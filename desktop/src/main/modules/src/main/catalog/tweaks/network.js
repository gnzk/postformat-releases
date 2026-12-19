// src/main/catalog/tweaks/network.ts
var ACTIVE_ADAPTERS = {
	mode: "active",
	kinds: ["ethernet", "wifi"]
};
/**
* Rede e Ping. Nenhum ajuste promete reduzir ping por si só: DNS muda a
* resolução de nomes, Nagle e economia de energia podem alterar latência em
* cenários específicos, e o usuário sempre pode reverter.
*/
var networkTweaks = defineTweaks([
	{
		id: "use-cloudflare-dns",
		name: {
			"pt-BR": "Usar DNS Cloudflare (1.1.1.1)",
			en: "Use Cloudflare DNS (1.1.1.1)"
		},
		summary: {
			"pt-BR": "Configura DNS estático Cloudflare nos adaptadores ativos.",
			en: "Configures Cloudflare static DNS on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define 1.1.1.1 e 1.0.0.1 como servidores DNS nos adaptadores Ethernet e Wi-Fi ativos.",
				en: "Sets 1.1.1.1 and 1.0.0.1 as DNS servers on active Ethernet and Wi-Fi adapters."
			},
			gains: {
				"pt-BR": "Pode acelerar a resolução de nomes e melhorar a privacidade em relação ao DNS do provedor. O ganho varia e não há garantia de ping menor.",
				en: "May speed up name resolution and improve privacy compared with the ISP DNS. Results vary and lower ping is not guaranteed."
			},
			loses: {
				"pt-BR": "Redes corporativas, cativos e filtros do provedor podem deixar de funcionar; o provedor de DNS passa a ver suas consultas.",
				en: "Corporate, captive or ISP-filtered networks may stop working; the DNS provider can see your queries."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "dnsServers",
			selector: ACTIVE_ADAPTERS,
			servers: ["1.1.1.1", "1.0.0.1"]
		}],
		recommendedFor: [],
		tags: [
			"dns",
			"rede",
			"cloudflare"
		],
		alternativesGroup: "dns-provider"
	},
	{
		id: "use-google-dns",
		name: {
			"pt-BR": "Usar DNS Google (8.8.8.8)",
			en: "Use Google DNS (8.8.8.8)"
		},
		summary: {
			"pt-BR": "Configura DNS estático Google nos adaptadores ativos.",
			en: "Configures Google static DNS on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define 8.8.8.8 e 8.8.4.4 como servidores DNS nos adaptadores Ethernet e Wi-Fi ativos.",
				en: "Sets 8.8.8.8 and 8.8.4.4 as DNS servers on active Ethernet and Wi-Fi adapters."
			},
			gains: {
				"pt-BR": "Pode acelerar a resolução de nomes em algumas redes. O ganho varia e não há garantia de ping menor.",
				en: "May speed up name resolution on some networks. Results vary and lower ping is not guaranteed."
			},
			loses: {
				"pt-BR": "Redes corporativas, cativos e filtros do provedor podem deixar de funcionar; o Google passa a ver suas consultas.",
				en: "Corporate, captive or ISP-filtered networks may stop working; Google can see your queries."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "dnsServers",
			selector: ACTIVE_ADAPTERS,
			servers: ["8.8.8.8", "8.8.4.4"]
		}],
		recommendedFor: [],
		tags: [
			"dns",
			"rede",
			"google"
		],
		alternativesGroup: "dns-provider"
	},
	{
		id: "use-quad9-dns",
		name: {
			"pt-BR": "Usar DNS Quad9 (9.9.9.9)",
			en: "Use Quad9 DNS (9.9.9.9)"
		},
		summary: {
			"pt-BR": "Configura DNS estático Quad9 nos adaptadores ativos.",
			en: "Configures Quad9 static DNS on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define 9.9.9.9 e 149.112.112.112 como servidores DNS nos adaptadores Ethernet e Wi-Fi ativos.",
				en: "Sets 9.9.9.9 and 149.112.112.112 as DNS servers on active Ethernet and Wi-Fi adapters."
			},
			gains: {
				"pt-BR": "Pode bloquear domínios maliciosos conhecidos e acelerar a resolução em algumas redes. O ganho varia.",
				en: "May block known malicious domains and speed up resolution on some networks. Results vary."
			},
			loses: {
				"pt-BR": "O bloqueio de domínios pode afetar serviços legítimos; redes corporativas e cativas podem deixar de funcionar.",
				en: "Domain blocking may affect legitimate services; corporate and captive networks may stop working."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "dnsServers",
			selector: ACTIVE_ADAPTERS,
			servers: ["9.9.9.9", "149.112.112.112"]
		}],
		recommendedFor: [],
		tags: [
			"dns",
			"rede",
			"quad9"
		],
		alternativesGroup: "dns-provider"
	},
	{
		id: "disable-nagle-algorithm",
		name: {
			"pt-BR": "Desativar o algoritmo de Nagle",
			en: "Disable the Nagle algorithm"
		},
		summary: {
			"pt-BR": "Reduz o agrupamento de pequenos pacotes TCP nos adaptadores ativos.",
			en: "Reduces small TCP packet coalescing on active adapters."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TCPNoDelay, TcpAckFrequency e TcpDelAckTicks para reduzir o atraso de pacotes pequenos nas interfaces Ethernet e Wi-Fi ativas.",
				en: "Sets TCPNoDelay, TcpAckFrequency and TcpDelAckTicks to reduce small-packet delay on active Ethernet and Wi-Fi interfaces."
			},
			gains: {
				"pt-BR": "Pode reduzir latência em jogos e aplicações interativas em cenários específicos. Não há garantia de FPS ou ping menor.",
				en: "May reduce latency in games and interactive apps in specific scenarios. No FPS or ping improvement is guaranteed."
			},
			loses: {
				"pt-BR": "Pode aumentar o tráfego de pacotes pequenos e o uso de CPU; conexões de rede lentas podem piorar.",
				en: "May increase small-packet traffic and CPU use; slow network connections may get worse."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "tcpInterfaceSetting",
			selector: ACTIVE_ADAPTERS,
			nagleEnabled: false
		}],
		recommendedFor: [],
		tags: [
			"tcp",
			"nagle",
			"latencia"
		]
	},
	{
		id: "disable-adapter-power-saving",
		name: {
			"pt-BR": "Desativar economia de energia do adaptador",
			en: "Disable network adapter power saving"
		},
		summary: {
			"pt-BR": "Impede que o Windows desligue o adaptador para economizar energia.",
			en: "Stops Windows from turning the adapter off to save power."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desativa a suspensão seletiva (SelectiveSuspend) nos adaptadores Ethernet e Wi-Fi ativos que expõem essa opção.",
				en: "Disables selective suspend on active Ethernet and Wi-Fi adapters that expose the option."
			},
			gains: {
				"pt-BR": "Pode evitar quedas e atrasos causados pela economia de energia do adaptador.",
				en: "May prevent drops and delays caused by adapter power saving."
			},
			loses: {
				"pt-BR": "O consumo de energia pode aumentar, especialmente em notebooks.",
				en: "Power consumption may increase, especially on laptops."
			}
		},
		category: "network",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "netAdapterPowerManagement",
			selector: ACTIVE_ADAPTERS,
			powerSavingEnabled: false
		}],
		recommendedFor: ["gamer"],
		tags: [
			"adaptador",
			"energia",
			"rede",
			"latencia"
		]
	},
	{
		id: "disable-energy-efficient-ethernet",
		name: {
			"pt-BR": "Desativar Ethernet com eficiência energética",
			en: "Disable Energy Efficient Ethernet"
		},
		summary: {
			"pt-BR": "Desativa o recurso EEE do adaptador Ethernet ativo.",
			en: "Disables the EEE feature on the active Ethernet adapter."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define a propriedade *EEE como 0 nos adaptadores Ethernet ativos que oferecem essa opção.",
				en: "Sets the *EEE property to 0 on active Ethernet adapters that offer it."
			},
			gains: {
				"pt-BR": "Pode reduzir microatrasos em redes com switches que negociam economia de energia de forma agressiva.",
				en: "May reduce micro-delays on networks with switches that aggressively negotiate power saving."
			},
			loses: {
				"pt-BR": "O consumo do adaptador pode aumentar; alguns drivers não expõem essa propriedade.",
				en: "Adapter power use may increase; some drivers do not expose this property."
			}
		},
		category: "network",
		risk: "safe",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "netAdapterProperty",
			selector: {
				mode: "active",
				kinds: ["ethernet"]
			},
			registryKeyword: "*EEE",
			value: "0"
		}],
		recommendedFor: [],
		tags: [
			"ethernet",
			"eee",
			"energia",
			"latencia"
		]
	},
	{
		id: "disable-interrupt-moderation",
		name: {
			"pt-BR": "Desativar moderação de interrupções",
			en: "Disable interrupt moderation"
		},
		summary: {
			"pt-BR": "Reduz o agrupamento de interrupções do adaptador Ethernet ativo.",
			en: "Reduces interrupt coalescing on the active Ethernet adapter."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define a propriedade *InterruptModeration como 0 nos adaptadores Ethernet ativos que oferecem essa opção.",
				en: "Sets the *InterruptModeration property to 0 on active Ethernet adapters that offer it."
			},
			gains: {
				"pt-BR": "Pode reduzir latência de rede em cenários específicos, à custa de mais interrupções.",
				en: "May reduce network latency in specific scenarios at the cost of more interrupts."
			},
			loses: {
				"pt-BR": "O uso de CPU pode aumentar; drivers que não suportam a propriedade não serão alterados.",
				en: "CPU use may increase; drivers that do not support the property will not be changed."
			}
		},
		category: "network",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "netAdapterProperty",
			selector: {
				mode: "active",
				kinds: ["ethernet"]
			},
			registryKeyword: "*InterruptModeration",
			value: "0"
		}],
		recommendedFor: [],
		tags: [
			"ethernet",
			"interrupcoes",
			"latencia"
		]
	}
]);
