// src/main/catalog/tweaks/define.ts
/**
* Toda definição de catálogo é validada pelo schema fechado antes de entrar no
* payload. O validador semântico roda depois, sobre o catálogo completo.
*/
function defineTweak(input) {
	return TweakDefinitionSchema.parse(input);
}
function defineTweaks(inputs) {
	return inputs.map(defineTweak);
}
