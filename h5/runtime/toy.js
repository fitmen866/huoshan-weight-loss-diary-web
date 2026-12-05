    async function loadToySdk() {
      if (!window.toy) {
        await new Promise((resolve) => {
          const sdk = document.createElement('script');
          sdk.src = 'https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js';
          sdk.onload = sdk.onerror = resolve;
          document.head.append(sdk);
        });
      }
      return window.toy;
    }

    async function withTimeout(promise, ms, fallback) {
      let timer;
      try {
        return await Promise.race([promise, new Promise((resolve) => {
          timer = setTimeout(resolve, ms, fallback);
        })]);
      } finally {
        clearTimeout(timer);
      }
    }

    function createToyCloudSave(sdkReady) {
      const manifestKey = 'huoshan_save_v1';
      const chunkKey = (index) => `${manifestKey}_${index}`;
      // One manifest plus up to 127 ASCII chunks, each within the SDK's byte limit.
      const chunkSize = 1024;
      const maxChunks = 127;
      const localOnly = { status: 'local', revision: '', payload: '' };
      const unavailable = { ...localOnly, status: 'error' };
      let toy;
      let enabled = false;
      let confirmed = '';
      let lastAttempt = '';
      let pending;
      let onSaved;
      let onNotice;
      let timer;
      let writing = false;
      let failures = 0;
      let retryAfter = 0;

      function readManifest(items) {
        if (items[manifestKey] === undefined) return null;
        const manifest = JSON.parse(items[manifestKey]);
        if (!/^[0-9a-f]{32}\.[0-9a-f]{64}$/.test(manifest?.revision) ||
            !Number.isInteger(manifest.chunks) || manifest.chunks < 1 || manifest.chunks > maxChunks) {
          throw new Error('Invalid cloud save manifest');
        }
        return manifest;
      }

      function isLocalOnly(error) {
        return error?.type === 'not_logged_in' || error?.type === 'unsupported' || error?.type === 'not_in_toy';
      }

      async function readInitial() {
        toy = await sdkReady;
        if (!toy || !await toy.isSupport('getCloudStorage') || !await toy.isSupport('setCloudStorage')) return localOnly;
        const items = await toy.getCloudStorage();
        const manifest = readManifest(items);
        if (!manifest) return { ...localOnly, status: 'ready' };
        const chunks = [];
        for (let index = 0; index < manifest.chunks; index++) {
          const part = items[chunkKey(index)];
          if (typeof part !== 'string' || !part.length || part.length > chunkSize || !/^[A-Za-z0-9+/=]+$/.test(part)) {
            throw new Error('Incomplete cloud save');
          }
          chunks.push(part);
        }
        return { status: 'ready', revision: manifest.revision, payload: chunks.join('') };
      }

      const loaded = withTimeout(readInitial(), 4500, unavailable)
        .catch((error) => isLocalOnly(error) ? localOnly : unavailable)
        .then((snapshot) => {
          enabled = snapshot.status === 'ready';
          confirmed = snapshot.revision;
          return snapshot;
        });

      function schedule(delay = 900) {
        if (!enabled || writing || !pending || timer !== undefined) return;
        timer = setTimeout(flush, Math.max(delay, retryAfter - Date.now()));
      }

      function acknowledge(revision) {
        confirmed = revision;
        if (pending?.revision === revision) pending = undefined;
        lastAttempt = '';
        failures = 0;
        retryAfter = 0;
        onSaved?.(revision);
      }

      async function flush() {
        clearTimeout(timer);
        timer = undefined;
        if (!enabled || writing || !pending || Date.now() < retryAfter) {
          schedule();
          return;
        }
        writing = true;
        let shouldSchedule = true;
        try {
          // Check for a changed account or an update from another device before replacing a save.
          const existing = readManifest(await toy.getCloudStorage([manifestKey]));
          const current = existing?.revision ?? '';
          if (lastAttempt && current === lastAttempt) acknowledge(current);
          if (current !== confirmed) {
            enabled = false;
            onNotice?.('云端进度已变化，本机进度已保留。请重新打开游戏同步。');
            return;
          }
          if (!pending) return;
          const { revision, payload } = pending;
          const chunks = Math.ceil(payload.length / chunkSize);
          if (chunks < 1 || chunks > maxChunks) {
            pending = undefined;
            onNotice?.('存档超出云端容量，本机进度已保留。');
            return;
          }
          const items = { [manifestKey]: JSON.stringify({ revision, chunks }) };
          for (let index = 0; index < Math.max(chunks, existing?.chunks ?? 0); index++) {
            items[chunkKey(index)] = index < chunks ? payload.slice(index * chunkSize, (index + 1) * chunkSize) : '0';
          }
          lastAttempt = revision;
          await toy.setCloudStorage(items);
          acknowledge(revision);
        } catch (error) {
          if (isLocalOnly(error)) {
            enabled = false;
            onNotice?.('B 站云存档已断开，本机进度已保留。');
          } else {
            failures++;
            const delay = Number(error?.code) === 307044 ? 8000 : 2000;
            retryAfter = Date.now() + Math.min(60000, delay * 2 ** (failures - 1));
            shouldSchedule = failures < 4;
            if (failures === 1) onNotice?.('云存档暂未同步，本机进度已保留。');
          }
        } finally {
          writing = false;
          if (shouldSchedule) schedule();
        }
      }

      window.addEventListener('online', () => schedule(0));
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) void flush();
        else schedule(0);
      });

      return {
        loaded,
        connectGame(load, saved, notice) {
          onSaved = saved;
          onNotice = notice;
          void loaded.then(({ status, revision, payload }) => load(status, revision, payload));
        },
        blockWrites() { enabled = false; },
        queue(revision, payload) {
          if (!enabled) return;
          pending = { revision, payload };
          schedule();
        },
      };
    }

    async function requestToyLandscape(sdkReady) {
      try {
        const toy = await sdkReady;
        if (await toy?.isSupport('setContainerMode')) {
          await toy.setContainerMode({ orientation: 'landscape', immersive: true });
        }
      } catch (error) {
        console.warn('使用页面横屏布局', error);
      }
    }

