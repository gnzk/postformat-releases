// src/renderer/src/hooks/useProfileData.ts
function errorText$2(cause) {
  return phase12ErrorText(friendlyBridgeError(cause));
}
function useProfileData() {
  const [configuration, setConfiguration] = (0, import_react.useState)(null);
  const [session, setSession] = (0, import_react.useState)(null);
  const [profiles, setProfiles] = (0, import_react.useState)([]);
  const [active, setActive] = (0, import_react.useState)(null);
  const [security, setSecurity] = (0, import_react.useState)(null);
  const [cloud, setCloud] = (0, import_react.useState)(null);
  const [importPreview, setImportPreview] = (0, import_react.useState)(null);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [discordFlowId, setDiscordFlowId] = (0, import_react.useState)(null);
  const [error, setError] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const mounted = (0, import_react.useRef)(true);
  const flowRef = (0, import_react.useRef)(null);
  const refreshSeq = (0, import_react.useRef)(0);
  const refresh = (0, import_react.useCallback)(async () => {
    const seq = ++refreshSeq.current;
    setLoading(true);
    const bridge = getBridge();
    bridge.auth
      .getConfiguration()
      .then((result) => {
        if (!mounted.current || seq !== refreshSeq.current) return;
        try {
          setConfiguration(unwrap(result));
        } catch {
          setConfiguration(null);
        }
      })
      .catch(() => {
        if (mounted.current && seq === refreshSeq.current)
          setConfiguration(null);
      });
    const [sessionResult, profilesResult, securityResult, cloudResult] =
      await Promise.allSettled([
        bridge.auth.getSession(),
        bridge.profile.listProfiles(),
        bridge.profile.getSecurity(),
        bridge.cloud.getStatus(),
      ]);
    if (!mounted.current || seq !== refreshSeq.current) return;
    if (sessionResult.status === "fulfilled")
      try {
        setSession(unwrap(sessionResult.value));
      } catch {
        setSession(null);
      }
    if (profilesResult.status === "fulfilled")
      try {
        setProfiles(unwrap(profilesResult.value));
      } catch (cause) {
        setError(errorText$2(cause));
      }
    else setError(errorText$2(profilesResult.reason));
    if (securityResult.status === "fulfilled")
      try {
        setSecurity(unwrap(securityResult.value));
      } catch {
        setSecurity(null);
      }
    if (cloudResult.status === "fulfilled")
      try {
        setCloud(unwrap(cloudResult.value));
      } catch {
        setCloud(null);
      }
    try {
      const activeResult = await bridge.profile.getActive();
      if (!mounted.current || seq !== refreshSeq.current) return;
      if (activeResult.ok) setActive(activeResult.value);
      else if (activeResult.error.code === "PROFILE_LOCKED") setActive(null);
      else setError(phase12ErrorText(activeResult.error.messageKey));
    } catch (cause) {
      if (mounted.current && seq === refreshSeq.current)
        setError(errorText$2(cause));
    } finally {
      if (mounted.current && seq === refreshSeq.current) setLoading(false);
    }
  }, []);
  (0, import_react.useEffect)(() => {
    mounted.current = true;
    refresh();
    return () => {
      mounted.current = false;
      if (flowRef.current)
        getBridge()
          .auth.cancelDiscord(flowRef.current)
          .catch(() => void 0);
    };
  }, [refresh]);
  (0, import_react.useEffect)(() => {
    let sawLocked = false;
    const timer = window.setInterval(() => {
      (async () => {
        try {
          const result = await getBridge().profile.getSecurity();
          if (!result.ok || !mounted.current) return;
          setSecurity(result.value);
          if (result.value.locked && !sawLocked) {
            sawLocked = true;
            setActive(null);
            await refresh();
          } else if (!result.value.locked) sawLocked = false;
        } catch {}
      })();
    }, 15e3);
    return () => window.clearInterval(timer);
  }, [refresh]);
  (0, import_react.useEffect)(() => {
    flowRef.current = discordFlowId;
    if (!discordFlowId) return;
    const timer = window.setInterval(() => {
      (async () => {
        try {
          if (unwrap(await getBridge().auth.getSession())?.mode === "discord") {
            setDiscordFlowId(null);
            flowRef.current = null;
            await refresh();
          }
        } catch {}
      })();
    }, 2500);
    return () => window.clearInterval(timer);
  }, [discordFlowId, refresh]);
  const run = (0, import_react.useCallback)(async (action, successNotice) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await action();
      if (mounted.current && successNotice) setNotice(successNotice);
      return result;
    } catch (cause) {
      if (mounted.current) setError(errorText$2(cause));
      return null;
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, []);
  const continueLocal = (0, import_react.useCallback)(
    async (displayName) => {
      await run(async () => {
        unwrap(
          await getBridge().auth.continueLocal({
            displayName: displayName.trim(),
          }),
        );
        await refresh();
      }, "Sessão local iniciada. Ela fica apenas neste computador.");
    },
    [refresh, run],
  );
  const continueAsGuest = (0, import_react.useCallback)(async () => {
    await run(async () => {
      unwrap(await getBridge().auth.continueGuest());
      await refresh();
    }, "Modo convidado ativo. Nada será sincronizado.");
  }, [refresh, run]);
  const startDiscord = (0, import_react.useCallback)(async () => {
    await run(async () => {
      const result = unwrap(await getBridge().auth.startDiscord());
      setDiscordFlowId(result.flowId);
      flowRef.current = result.flowId;
      setNotice("Login aberto no navegador. Conclua a autorização do Discord.");
    });
  }, [run]);
  const cancelDiscord = (0, import_react.useCallback)(async () => {
    const flowId = discordFlowId;
    if (!flowId) return;
    await run(async () => {
      unwrap(await getBridge().auth.cancelDiscord(flowId));
      setDiscordFlowId(null);
      flowRef.current = null;
    }, "Login Discord cancelado.");
  }, [discordFlowId, run]);
  const logout = (0, import_react.useCallback)(async () => {
    await run(async () => {
      unwrap(await getBridge().auth.logout());
      setDiscordFlowId(null);
      await refresh();
    }, "Sessão encerrada. Os perfis locais continuam neste PC.");
  }, [refresh, run]);
  const createProfile = (0, import_react.useCallback)(
    async (name, appearance) => {
      return run(async () => {
        const profile = unwrap(
          await getBridge().profile.create({
            name: name.trim(),
            ...(appearance ? { appearance } : {}),
          }),
        );
        await refresh();
        return profile;
      }, "Perfil criado e ativado.");
    },
    [refresh, run],
  );
  const switchProfile = (0, import_react.useCallback)(
    async (profileId) => {
      return run(async () => {
        const result = await getBridge().profile.switchProfile(profileId);
        if (!result.ok) await refresh();
        const profile = unwrap(result);
        await refresh();
        return profile;
      }, "Perfil ativado.");
    },
    [refresh, run],
  );
  const updateProfile = (0, import_react.useCallback)(
    async (profile) => {
      return run(async () => {
        const result = await getBridge().profile.update(profile);
        if (!result.ok) await refresh();
        const saved = unwrap(result);
        await refresh();
        return saved;
      }, "Perfil salvo.");
    },
    [refresh, run],
  );
  const deleteProfile = (0, import_react.useCallback)(
    async (request) => {
      return (
        (await run(async () => {
          unwrap(await getBridge().profile.deleteProfile(request));
          await refresh();
          return true;
        }, "Perfil excluído.")) ?? false
      );
    },
    [refresh, run],
  );
  const exportProfile = (0, import_react.useCallback)(
    async (passphrase) => {
      const activeId = active?.id;
      if (!activeId) return null;
      return run(async () => {
        const result = unwrap(
          await getBridge().profile.exportProfile({
            profileId: activeId,
            passphrase,
          }),
        );
        setNotice(`Perfil cifrado exportado para ${result.filePath}.`);
        return result;
      });
    },
    [active?.id, run],
  );
  const inspectImport = (0, import_react.useCallback)(
    async (passphrase) => {
      return run(async () => {
        const preview = unwrap(
          await getBridge().profile.inspectImport({ passphrase }),
        );
        setImportPreview(preview);
        return preview;
      });
    },
    [run],
  );
  const applyImport = (0, import_react.useCallback)(
    async (previewId, importAsNew) => {
      return run(async () => {
        const profile = unwrap(
          await getBridge().profile.applyImport({
            previewId,
            importAsNew,
            confirmed: true,
          }),
        );
        setImportPreview(null);
        await refresh();
        return profile;
      }, "Perfil importado.");
    },
    [refresh, run],
  );
  const setLock = (0, import_react.useCallback)(
    async (secret, autoLockMinutes) => {
      return (
        (await run(async () => {
          unwrap(
            await getBridge().profile.setLock({
              secret,
              settings: {
                pinEnabled: true,
                autoLockMinutes,
              },
            }),
          );
          await refresh();
          return true;
        }, "Bloqueio do perfil configurado.")) ?? false
      );
    },
    [refresh, run],
  );
  const removeLock = (0, import_react.useCallback)(
    async (secret) => {
      return (
        (await run(async () => {
          unwrap(await getBridge().profile.removeLock({ secret }));
          await refresh();
          return true;
        }, "Bloqueio removido.")) ?? false
      );
    },
    [refresh, run],
  );
  const changeSecret = (0, import_react.useCallback)(
    async (currentSecret, nextSecret) => {
      return (
        (await run(async () => {
          unwrap(
            await getBridge().profile.changeSecret({
              currentSecret,
              nextSecret,
            }),
          );
          return true;
        }, "PIN ou frase-senha alterados.")) ?? false
      );
    },
    [run],
  );
  const lock = (0, import_react.useCallback)(async () => {
    return (
      (await run(async () => {
        unwrap(await getBridge().profile.lock());
        await refresh();
        return true;
      }, "Perfil bloqueado.")) ?? false
    );
  }, [refresh, run]);
  const unlock = (0, import_react.useCallback)(
    async (secret) => {
      return run(async () => {
        const profile = unwrap(await getBridge().profile.unlock({ secret }));
        await refresh();
        return profile;
      }, "Perfil desbloqueado.");
    },
    [refresh, run],
  );
  const configureCloud = (0, import_react.useCallback)(
    async (enabled) => {
      return (
        (await run(
          async () => {
            const status = unwrap(
              await getBridge().cloud.configure({
                enabled,
                e2eeEnabled: true,
              }),
            );
            setCloud(status);
            return true;
          },
          enabled
            ? "Nuvem habilitada com E2EE obrigatório."
            : "Nuvem desabilitada.",
        )) ?? false
      );
    },
    [run],
  );
  const syncCloud = (0, import_react.useCallback)(
    async (passphrase) => {
      return run(async () => {
        const activeId = active?.id;
        if (!activeId) throw new Error("Sem perfil ativo");
        const result = unwrap(
          await getBridge().cloud.sync({
            profileId: activeId,
            e2eePassphrase: passphrase,
          }),
        );
        const status = unwrap(await getBridge().cloud.getStatus());
        setCloud(status);
        await refresh();
        return result;
      });
    },
    [active?.id, refresh, run],
  );
  const resolveConflict = (0, import_react.useCallback)(
    async (conflictId, resolution) => {
      return run(async () => {
        const result = unwrap(
          await getBridge().cloud.resolveConflict({
            conflictId,
            resolution,
          }),
        );
        const status = unwrap(await getBridge().cloud.getStatus());
        setCloud(status);
        await refresh();
        return result;
      }, "Conflito resolvido.");
    },
    [refresh, run],
  );
  const wipeCloud = (0, import_react.useCallback)(async () => {
    return (
      (await run(async () => {
        unwrap(await getBridge().cloud.wipe());
        await refresh();
        return true;
      }, "Dados da nuvem apagados.")) ?? false
    );
  }, [refresh, run]);
  const exportData = (0, import_react.useCallback)(
    async (encrypt, passphrase) => {
      return run(async () => {
        const result = unwrap(
          await getBridge().auth.exportData({
            encrypt,
            ...(passphrase ? { passphrase } : {}),
          }),
        );
        setNotice(`Dados exportados para ${result.filePath}.`);
        return result.filePath;
      });
    },
    [run],
  );
  const deleteAccount = (0, import_react.useCallback)(
    async (deleteLocalData, deleteCloudData) => {
      return (
        (await run(async () => {
          unwrap(
            await getBridge().auth.deleteAccount({
              deleteLocalData,
              deleteCloudData,
              confirmed: true,
            }),
          );
          await refresh();
          return true;
        }, "Dados de perfil apagados conforme a seleção.")) ?? false
      );
    },
    [refresh, run],
  );
  return {
    data: {
      configuration,
      session,
      profiles,
      active,
      security,
      cloud,
      importPreview,
      loading,
      busy,
      discordFlowId,
      error,
      notice,
    },
    refresh,
    continueLocal,
    continueAsGuest,
    startDiscord,
    cancelDiscord,
    logout,
    createProfile,
    switchProfile,
    updateProfile,
    deleteProfile,
    exportProfile,
    inspectImport,
    applyImport,
    clearImportPreview: () => setImportPreview(null),
    setLock,
    removeLock,
    changeSecret,
    lock,
    unlock,
    configureCloud,
    syncCloud,
    resolveConflict,
    wipeCloud,
    exportData,
    deleteAccount,
    clearError: () => setError(null),
    clearNotice: () => setNotice(null),
  };
}
