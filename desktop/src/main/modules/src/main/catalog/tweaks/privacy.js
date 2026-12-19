// src/main/catalog/tweaks/privacy.ts
var privacyTweaks = defineTweaks([
	{
		id: "disable-advertising-id",
		name: {
			"pt-BR": "Desativar o ID de publicidade",
			en: "Disable the advertising ID"
		},
		summary: {
			"pt-BR": "Impede que aplicativos usem um identificador para anúncios personalizados.",
			en: "Prevents apps from using an identifier for personalized ads."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define Enabled como 0 na chave AdvertisingInfo do usuário atual.",
				en: "Sets Enabled to 0 in the current user AdvertisingInfo key."
			},
			gains: {
				"pt-BR": "Reduz a personalização de anúncios em aplicativos que respeitam essa preferência.",
				en: "Reduces ad personalization in apps that honour this preference."
			},
			loses: {
				"pt-BR": "Anúncios podem ficar menos relevantes; cada aplicativo decide se respeita o ajuste.",
				en: "Ads may become less relevant; each app decides whether to honour the setting."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo",
			valueName: "Enabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"anuncios",
			"privacidade",
			"publicidade"
		]
	},
	{
		id: "disable-suggested-content",
		name: {
			"pt-BR": "Reduzir sugestões e conteúdo promocional",
			en: "Reduce suggestions and promotional content"
		},
		summary: {
			"pt-BR": "Desativa sugestões do Windows e conteúdos patrocinados no menu Iniciar.",
			en: "Turns off Windows suggestions and sponsored content in Start."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Ajusta quatro preferências do Content Delivery Manager no usuário atual para não baixar sugestões.",
				en: "Adjusts four Content Delivery Manager preferences for the current user to stop suggestion downloads."
			},
			gains: {
				"pt-BR": "Menos conteúdo promocional e menos atividade de rede em segundo plano.",
				en: "Less promotional content and less background network activity."
			},
			loses: {
				"pt-BR": "Você deixa de receber sugestões de aplicativos e dicas do Windows.",
				en: "You stop receiving app suggestions and Windows tips."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SubscribedContent-338388Enabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SubscribedContent-338389Enabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SoftLandingEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager",
				valueName: "SystemPaneSuggestionsEnabled",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"sugestoes",
			"privacidade",
			"iniciar"
		]
	},
	{
		id: "disable-tailored-experiences",
		name: {
			"pt-BR": "Desativar experiências personalizadas",
			en: "Disable tailored experiences"
		},
		summary: {
			"pt-BR": "Deixa de usar dados de diagnóstico para personalizar dicas e conteúdo.",
			en: "Stops using diagnostic data to personalize tips and content."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define TailoredExperiencesWithDiagnosticDataEnabled como 0 no usuário atual.",
				en: "Sets TailoredExperiencesWithDiagnosticDataEnabled to 0 for the current user."
			},
			gains: {
				"pt-BR": "Reduz o uso de dados de diagnóstico para personalização.",
				en: "Reduces the use of diagnostic data for personalization."
			},
			loses: {
				"pt-BR": "Algumas dicas e sugestões personalizadas deixam de aparecer.",
				en: "Some personalized tips and suggestions stop appearing."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
			valueName: "TailoredExperiencesWithDiagnosticDataEnabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"personalizacao",
			"diagnostico",
			"privacidade"
		]
	},
	{
		id: "disable-activity-history",
		name: {
			"pt-BR": "Desativar histórico de atividades",
			en: "Disable activity history"
		},
		summary: {
			"pt-BR": "Interrompe a coleta e o envio do histórico de atividades.",
			en: "Stops collecting and uploading activity history."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desativa publicação, upload e feed de atividades nas preferências do usuário e nas políticas do perfil.",
				en: "Disables activity publishing, upload and feed in user preferences and profile policies."
			},
			gains: {
				"pt-BR": "Menos histórico de uso armazenado e sincronizado com a conta Microsoft.",
				en: "Less usage history stored and synchronized with the Microsoft account."
			},
			loses: {
				"pt-BR": "A linha do tempo e a retomada de atividades entre dispositivos podem deixar de funcionar.",
				en: "Timeline and cross-device activity resume may stop working."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
				valueName: "PublishUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Privacy",
				valueName: "UploadUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
				valueName: "EnableActivityFeed",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
				valueName: "PublishUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			},
			{
				kind: "registrySet",
				hive: "HKCU",
				key: "Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
				valueName: "UploadUserActivities",
				value: {
					type: "REG_DWORD",
					data: 0
				}
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"historico",
			"atividades",
			"privacidade"
		]
	},
	{
		id: "disable-background-apps",
		name: {
			"pt-BR": "Reduzir aplicativos em segundo plano",
			en: "Reduce background apps"
		},
		summary: {
			"pt-BR": "Impede que aplicativos da Store continuem ativos em segundo plano.",
			en: "Prevents Store apps from staying active in the background."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define GlobalUserDisabled como 1 e BackgroundAppGlobalToggle como 0 para o usuário atual.",
				en: "Sets GlobalUserDisabled to 1 and BackgroundAppGlobalToggle to 0 for the current user."
			},
			gains: {
				"pt-BR": "Menos atividade em segundo plano e menor consumo de recursos por aplicativos da Store.",
				en: "Less background activity and lower resource use by Store apps."
			},
			loses: {
				"pt-BR": "Notificações, sincronização e tarefas em segundo plano de alguns aplicativos podem parar.",
				en: "Notifications, sync and background tasks from some apps may stop."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications",
			valueName: "GlobalUserDisabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications",
			valueName: "BackgroundAppGlobalToggle",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: ["gamer"],
		tags: [
			"segundo-plano",
			"privacidade",
			"desempenho"
		]
	},
	{
		id: "disable-error-reporting",
		name: {
			"pt-BR": "Desativar relatórios de erro do Windows",
			en: "Disable Windows Error Reporting"
		},
		summary: {
			"pt-BR": "Impede o envio automático de relatórios de falhas à Microsoft.",
			en: "Stops automatic crash reports from being sent to Microsoft."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define Disabled como 1 para o Windows Error Reporting no usuário e na máquina.",
				en: "Sets Disabled to 1 for Windows Error Reporting for the user and the machine."
			},
			gains: {
				"pt-BR": "Menos coleta e envio de dados de falhas em segundo plano.",
				en: "Less background crash data collection and upload."
			},
			loses: {
				"pt-BR": "Relatórios de falhas não serão enviados; o diagnóstico de problemas pode ficar mais difícil.",
				en: "Crash reports will not be sent; troubleshooting may become harder."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\Windows Error Reporting",
			valueName: "Disabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows\\Windows Error Reporting",
			valueName: "Disabled",
			value: {
				type: "REG_DWORD",
				data: 1
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"erros",
			"relatorios",
			"privacidade"
		]
	},
	{
		id: "limit-telemetry-policy",
		name: {
			"pt-BR": "Limitar telemetria opcional por política",
			en: "Limit optional telemetry by policy"
		},
		summary: {
			"pt-BR": "Define a telemetria opcional no nível mínimo permitido pela edição.",
			en: "Sets optional telemetry to the minimum level allowed by the edition."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AllowTelemetry como 0 na política de coleta de dados. Edições que exigem telemetria de segurança continuam funcionando.",
				en: "Sets AllowTelemetry to 0 in the data collection policy. Editions that require security telemetry keep working."
			},
			gains: {
				"pt-BR": "Reduz dados de diagnóstico opcionais enviados à Microsoft.",
				en: "Reduces optional diagnostic data sent to Microsoft."
			},
			loses: {
				"pt-BR": "Alguns recursos de diagnóstico e o programa Insider podem ficar limitados.",
				en: "Some diagnostic features and the Insider program may be limited."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\DataCollection",
			valueName: "AllowTelemetry",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced",
			"maximum"
		],
		tags: ["telemetria", "privacidade"]
	},
	{
		id: "disable-compatibility-appraiser",
		name: {
			"pt-BR": "Desativar o Microsoft Compatibility Appraiser",
			en: "Disable Microsoft Compatibility Appraiser"
		},
		summary: {
			"pt-BR": "Desabilita a tarefa de avaliação de compatibilidade do Windows.",
			en: "Disables the Windows compatibility appraisal scheduled task."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desabilita a tarefa agendada Microsoft Compatibility Appraiser no Windows.",
				en: "Disables the Microsoft Compatibility Appraiser scheduled task in Windows."
			},
			gains: {
				"pt-BR": "Evita uma tarefa periódica de coleta e avaliação em segundo plano.",
				en: "Avoids a periodic collection and appraisal task in the background."
			},
			loses: {
				"pt-BR": "A avaliação de compatibilidade para atualizações do Windows pode ficar desatualizada.",
				en: "Compatibility assessment for Windows updates may become stale."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "scheduledTaskState",
			taskPath: "\\Microsoft\\Windows\\Application Experience\\Microsoft Compatibility Appraiser",
			state: "disabled"
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced",
			"maximum"
		],
		tags: [
			"tarefa",
			"privacidade",
			"compatibilidade"
		]
	},
	{
		id: "disable-diagtrack-service",
		name: {
			"pt-BR": "Desativar o serviço DiagTrack",
			en: "Disable the DiagTrack service"
		},
		summary: {
			"pt-BR": "Desabilita o serviço de telemetria Connected User Experiences and Telemetry.",
			en: "Disables the Connected User Experiences and Telemetry service."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Muda o tipo de inicialização do serviço DiagTrack para desabilitado.",
				en: "Changes the DiagTrack service startup type to disabled."
			},
			gains: {
				"pt-BR": "Reduz a coleta de telemetria em segundo plano.",
				en: "Reduces background telemetry collection."
			},
			loses: {
				"pt-BR": "Ferramentas de diagnóstico, Feedback Hub e alguns recursos de suporte podem deixar de funcionar.",
				en: "Diagnostic tools, Feedback Hub and some support features may stop working."
			}
		},
		category: "privacy",
		risk: "moderate",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "serviceStartType",
			serviceName: "DiagTrack",
			startType: "disabled"
		}],
		recommendedFor: ["gamer", "maximum"],
		tags: [
			"telemetria",
			"servico",
			"privacidade"
		]
	},
	{
		id: "disable-delivery-optimization-peer",
		name: {
			"pt-BR": "Desativar compartilhamento do Delivery Optimization",
			en: "Disable Delivery Optimization peering"
		},
		summary: {
			"pt-BR": "Restringe atualizações do Windows a HTTP, sem upload para outros PCs.",
			en: "Restricts Windows updates to HTTP without uploading to other PCs."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define DoDownloadMode como 0 nas configurações e na política do Delivery Optimization.",
				en: "Sets DoDownloadMode to 0 in Delivery Optimization settings and policy."
			},
			gains: {
				"pt-BR": "Evita que o PC envie partes de atualizações para outros computadores.",
				en: "Prevents the PC from uploading update parts to other computers."
			},
			loses: {
				"pt-BR": "Downloads podem usar mais banda da internet e menos da rede local.",
				en: "Downloads may use more internet bandwidth and less local network bandwidth."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\DeliveryOptimization\\Config",
			valueName: "DoDownloadMode",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\DeliveryOptimization",
			valueName: "DoDownloadMode",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"delivery-optimization",
			"rede",
			"privacidade"
		]
	},
	{
		id: "disable-cortana-search-location",
		name: {
			"pt-BR": "Desativar Cortana e localização na pesquisa",
			en: "Disable Cortana and search location"
		},
		summary: {
			"pt-BR": "Impede o uso de localização pela Pesquisa e desabilita a Cortana por política.",
			en: "Stops Search from using location and disables Cortana by policy."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define AllowCortana e AllowSearchToUseLocation como 0 nas políticas de pesquisa.",
				en: "Sets AllowCortana and AllowSearchToUseLocation to 0 in search policies."
			},
			gains: {
				"pt-BR": "Menos uso de localização e da assistente em recursos de pesquisa.",
				en: "Less location and assistant use in search features."
			},
			loses: {
				"pt-BR": "Recursos de pesquisa que dependem de localização ou da Cortana deixam de responder.",
				en: "Search features that depend on location or Cortana stop responding."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [{
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\Windows Search",
			valueName: "AllowCortana",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKLM",
			key: "Software\\Policies\\Microsoft\\Windows\\Windows Search",
			valueName: "AllowSearchToUseLocation",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"cortana",
			"pesquisa",
			"localizacao"
		]
	},
	{
		id: "disable-start-web-search",
		name: {
			"pt-BR": "Desativar resultados da web no menu Iniciar",
			en: "Disable Start web results"
		},
		summary: {
			"pt-BR": "Reduz a busca na web e o consentimento da Cortana no menu Iniciar.",
			en: "Reduces web search and Cortana consent in the Start menu."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define BingSearchEnabled e CortanaConsent como 0 no usuário atual.",
				en: "Sets BingSearchEnabled and CortanaConsent to 0 for the current user."
			},
			gains: {
				"pt-BR": "A pesquisa do menu Iniciar fica mais local e envia menos consultas.",
				en: "Start search stays more local and sends fewer queries."
			},
			loses: {
				"pt-BR": "Você deixa de receber resultados da web diretamente no menu Iniciar.",
				en: "You stop receiving web results directly in Start."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: false,
		operations: [{
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Search",
			valueName: "BingSearchEnabled",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}, {
			kind: "registrySet",
			hive: "HKCU",
			key: "Software\\Microsoft\\Windows\\CurrentVersion\\Search",
			valueName: "CortanaConsent",
			value: {
				type: "REG_DWORD",
				data: 0
			}
		}],
		recommendedFor: [
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"pesquisa",
			"web",
			"privacidade"
		]
	},
	{
		id: "disable-cloud-consumer-content",
		name: {
			"pt-BR": "Desativar conteúdo de consumidor por política",
			en: "Disable consumer content by policy"
		},
		summary: {
			"pt-BR": "Bloqueia recursos e conteúdo de consumidor da nuvem no Windows.",
			en: "Blocks Windows cloud consumer features and content."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Define três políticas de CloudContent que desativam recursos de consumidor e conteúdo otimizado para a nuvem.",
				en: "Sets three CloudContent policies that disable consumer features and cloud-optimized content."
			},
			gains: {
				"pt-BR": "Menos sugestões automáticas e conteúdo promocional em nível de máquina.",
				en: "Fewer automatic suggestions and promotional content at machine level."
			},
			loses: {
				"pt-BR": "Sugestões da Microsoft e alguns recursos de conta podem desaparecer.",
				en: "Microsoft suggestions and some account features may disappear."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: true,
		requiresElevation: true,
		operations: [
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Policies\\Microsoft\\Windows\\CloudContent",
				valueName: "DisableWindowsConsumerFeatures",
				value: {
					type: "REG_DWORD",
					data: 1
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Policies\\Microsoft\\Windows\\CloudContent",
				valueName: "DisableConsumerAccountStateContent",
				value: {
					type: "REG_DWORD",
					data: 1
				}
			},
			{
				kind: "registrySet",
				hive: "HKLM",
				key: "Software\\Policies\\Microsoft\\Windows\\CloudContent",
				valueName: "DisableCloudOptimizedContent",
				value: {
					type: "REG_DWORD",
					data: 1
				}
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"conteudo",
			"nuvem",
			"privacidade"
		]
	},
	{
		id: "disable-feedback-and-ceip-tasks",
		name: {
			"pt-BR": "Desativar tarefas de feedback e CEIP",
			en: "Disable feedback and CEIP tasks"
		},
		summary: {
			"pt-BR": "Desabilita tarefas de feedback e do Programa de Experiência do Cliente.",
			en: "Disables Feedback and Customer Experience Improvement Program tasks."
		},
		description: {
			whatItDoes: {
				"pt-BR": "Desabilita cinco tarefas agendadas de feedback e de telemetria do CEIP.",
				en: "Disables five Feedback and CEIP telemetry scheduled tasks."
			},
			gains: {
				"pt-BR": "Evita execuções periódicas de coleta dessas tarefas.",
				en: "Avoids periodic collection runs from these tasks."
			},
			loses: {
				"pt-BR": "O envio de feedback e alguns diagnósticos agendados ficam desativados.",
				en: "Feedback submission and some scheduled diagnostics are disabled."
			}
		},
		category: "privacy",
		risk: "safe",
		effect: "small",
		requiresRestart: false,
		requiresElevation: true,
		operations: [
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Feedback\\Siuf\\DmClient",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Feedback\\Siuf\\DmClientOnScenarioDownload",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Customer Experience Improvement Program\\Consolidator",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Customer Experience Improvement Program\\UsbCeip",
				state: "disabled"
			},
			{
				kind: "scheduledTaskState",
				taskPath: "\\Microsoft\\Windows\\Customer Experience Improvement Program\\KernelCeipTask",
				state: "disabled"
			}
		],
		recommendedFor: [
			"gamer",
			"work",
			"laptop",
			"balanced"
		],
		tags: [
			"tarefas",
			"telemetria",
			"privacidade"
		]
	}
]);
