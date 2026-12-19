const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '../src/renderer/modules/src/renderer/src', name), 'utf8');

function loadLayer(settings) {
  const jsx = (type, props) => ({ type, props });
  const context = {
    import_jsx_runtime: { jsx, jsxs: jsx, Fragment: 'fragment' },
    useTheme: () => settings,
    cn: (...values) => values.filter(Boolean).join(' '),
    PumpkinIcon: 'pumpkin', BatIcon: 'bat'
  };
  return vm.runInNewContext(
    read('lib/seasonalTheme.js') + '\n' + read('components/seasonal/SeasonalThemeLayer.js') +
      '\n;({ seasonalContentFor, SeasonalThemeLayer })', context);
}

test('temas sazonais são reconhecidos e temas comuns não criam camadas', () => {
  const { seasonalContentFor, SeasonalThemeLayer } = loadLayer({ preset: { id: 'default' } });
  assert.equal(seasonalContentFor('christmas').id, 'christmas');
  assert.equal(seasonalContentFor('halloween').id, 'halloween');
  assert.equal(seasonalContentFor('unknown'), null);
  assert.equal(SeasonalThemeLayer({}), null);
});

test('camada natalina é decorativa e respeita movimento reduzido', () => {
  const settings = { preset: { id: 'christmas' }, reducedMotion: true, animatedBackground: true };
  const { SeasonalThemeLayer } = loadLayer(settings);
  const layer = SeasonalThemeLayer({ variant: 'splash' });
  assert.equal(layer.props['aria-hidden'], 'true');
  assert.match(layer.props.className, /pf-seasonal-layer/);
  assert.doesNotMatch(layer.props.className, /pf-seasonal-animated/);
  settings.reducedMotion = false;
  assert.match(SeasonalThemeLayer({}).props.className, /pf-seasonal-animated/);
  settings.animatedBackground = false;
  assert.doesNotMatch(SeasonalThemeLayer({}).props.className, /pf-seasonal-animated/);
});

test('animação de neve tem keyframes e preserva foco e entrada', () => {
  const css = fs.readFileSync(path.join(__dirname, '../src/renderer/assets/app.css'), 'utf8');
  const layer = css.match(/\.pf-seasonal-layer\s*\{([^}]+)\}/)?.[1] ?? '';
  const animation = css.match(/\.pf-seasonal-animated\s+\.pf-seasonal-snowflake\s*\{([^}]+)\}/)?.[1] ?? '';
  const name = animation.match(/animation-name:\s*([\w-]+)/)?.[1];
  assert.match(layer, /pointer-events:\s*none/);
  assert.ok(name, 'a neve deve declarar uma animação');
  assert.ok(css.includes('@keyframes ' + name), 'a animação precisa de keyframes');
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /:focus-visible/);
});
