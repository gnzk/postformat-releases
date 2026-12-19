// src/main/catalog/tweaks/services.ts
/**
* Serviços. Só entram serviços cujo alvo é restaurável e que não participam
* de segurança, atualização, rede essencial ou inicialização do sistema.
* Todos são manuais: desativar serviços pode quebrar recursos específicos.
*/
var servicesTweaks = defineTweaks([
	{
		id: "disable-maps-broker-service",
		name: {
			"pt-BR": "Desativar o serviço de mapas baixados",
			en: "Disable the downloaded maps service"
		},
		summary: {
			"pt-BR": "Desativa o MapsBroker, usado por aplicativos de mapas offline.",
			en: "Disables MapsBroker, used by offline map applications."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço MapsBroker para desabilitado.",
				en: "Changes the MapsBroker service startup type to disabled."
			},
			gains: {
				"pt-BR": "Evita um serviço em segundo plano que costuma ficar ocioso.",
				en: "Avoids a mostly idle background service."
			},
			loses: {
				"pt-BR": "Mapas offline do Windows e alguns aplicativos podem não funcionar.",
				en: "Windows offline maps and some apps may stop working."
			}
		},
		category: "services",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "MapsBroker",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"mapas",
			"segundo-plano"
		]
	},
	{
		id: "disable-media-sharing-service",
		name: {
			"pt-BR": "Desativar compartilhamento de mídia",
			en: "Disable media sharing"
		},
		summary: {
			"pt-BR": "Desativa o WMPNetworkSvc, usado para compartilhar mídia pela rede.",
			en: "Disables WMPNetworkSvc, used to share media over the network."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do WMPNetworkSvc para desabilitado.",
				en: "Changes the WMPNetworkSvc startup type to disabled."
			},
			gains: {
				"pt-BR": "Elimina um serviço de compartilhamento que a maioria dos usuários não usa.",
				en: "Removes a sharing service most users do not use."
			},
			loses: {
				"pt-BR": "O compartilhamento de mídia do Windows Media Player deixa de funcionar.",
				en: "Windows Media Player media sharing stops working."
			}
		},
		category: "services",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "WMPNetworkSvc",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"midia",
			"rede"
		]
	},
	{
		id: "disable-retail-demo-service",
		name: {
			"pt-BR": "Desativar o serviço de demonstração de varejo",
			en: "Disable the retail demo service"
		},
		summary: {
			"pt-BR": "Desativa o RetailDemo, usado em modo de demonstração em lojas.",
			en: "Disables RetailDemo, used in retail demonstration mode."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço RetailDemo para desabilitado.",
				en: "Changes the RetailDemo service startup type to disabled."
			},
			gains: {
				"pt-BR": "Remove um serviço de demonstração que não tem uso em um PC pessoal.",
				en: "Removes a demonstration service that has no use on a personal PC."
			},
			loses: {
				"pt-BR": "O modo de demonstração de varejo deixa de funcionar.",
				en: "Retail demonstration mode stops working."
			}
		},
		category: "services",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "RetailDemo",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"varejo",
			"segundo-plano"
		]
	},
	{
		id: "disable-geolocation-service",
		name: {
			"pt-BR": "Desativar o serviço de localização",
			en: "Disable the location service"
		},
		summary: {
			"pt-BR": "Desativa o LFSvc e reduz o uso de localização pelo sistema.",
			en: "Disables LFSvc and reduces system location use."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço LFSvc para desabilitado.",
				en: "Changes the LFSvc service startup type to disabled."
			},
			gains: {
				"pt-BR": "Reduz a coleta de localização em segundo plano.",
				en: "Reduces background location collection."
			},
			loses: {
				"pt-BR": "Recursos que dependem de localização, como clima e mapas, podem deixar de funcionar corretamente.",
				en: "Features that depend on location, such as weather and maps, may stop working correctly."
			}
		},
		category: "services",
		risk: "moderate",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "LFSvc",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"localizacao",
			"privacidade"
		]
	},
	{
		id: "disable-windows-search-service",
		name: {
			"pt-BR": "Desativar o serviço de Pesquisa do Windows",
			en: "Disable the Windows Search service"
		},
		summary: {
			"pt-BR": "Desativa o WSearch e a indexação em segundo plano.",
			en: "Disables WSearch and background indexing."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço WSearch para desabilitado.",
				en: "Changes the WSearch service startup type to disabled."
			},
			gains: {
				"pt-BR": "Pode reduzir o uso de disco e CPU em máquinas com muitos arquivos; o efeito varia.",
				en: "May reduce disk and CPU use on machines with many files; results vary."
			},
			loses: {
				"pt-BR": "A pesquisa do menu Iniciar e do Explorer fica mais lenta e limitada; resultados indexados podem sumir.",
				en: "Start and Explorer search become slower and limited; indexed results may disappear."
			}
		},
		category: "services",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "WSearch",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"pesquisa",
			"indexacao"
		]
	},
	{
		id: "disable-sysmain-service",
		name: {
			"pt-BR": "Desativar o serviço SysMain",
			en: "Disable the SysMain service"
		},
		summary: {
			"pt-BR": "Desativa o SysMain, antigo Superfetch, que pré-carrega aplicativos.",
			en: "Disables SysMain, formerly Superfetch, which preloads applications."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço SysMain para desabilitado.",
				en: "Changes the SysMain service startup type to disabled."
			},
			gains: {
				"pt-BR": "Pode reduzir atividade de disco em alguns sistemas. Em SSDs o ganho costuma ser pequeno ou nulo.",
				en: "May reduce disk activity on some systems. On SSDs the gain is usually small or zero."
			},
			loses: {
				"pt-BR": "A abertura de aplicativos pode ficar mais lenta, sobretudo em HDs e em PCs com pouca RAM.",
				en: "App launches may become slower, especially on HDDs and low-RAM PCs."
			}
		},
		category: "services",
		risk: "moderate",
		effect: "questionable",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "SysMain",
			startType: "disabled"
		}],
		recommendedFor: [],
		tags: [
			"servico",
			"sysmain",
			"disco"
		]
	}
]);
