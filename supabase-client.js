/* Integração Supabase + adaptador compatível com a antiga API de documentos.
 * Não coloque service_role aqui. O navegador usa somente a publishable/anon key.
 */
(function () {
  'use strict';

  const state = { client: null, user: null, db: null, room: null, ready: null };
  const clone = value => value == null ? value : JSON.parse(JSON.stringify(value));
  const err = (message, code) => Object.assign(new Error(message), { code: code || 'supabase_error' });

  async function loadConfig() {
    const response = await fetch('/api/supabase-config', { cache: 'no-store' });
    const config = await response.json().catch(() => ({}));
    if (!response.ok || !config.url || !config.anonKey) {
      throw err(config.error || 'Supabase não configurado. Verifique as variáveis de ambiente.', 'config_missing');
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw err('A biblioteca Supabase não carregou. Verifique a conexão e recarregue.', 'sdk_missing');
    }
    state.client = window.supabase.createClient(config.url, config.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      realtime: { params: { eventsPerSecond: 10 } }
    });
    const { data, error } = await state.client.auth.getSession();
    if (error) throw error;
    state.user = data.session && data.session.user || null;
    renderAccountWidget();
    state.db = makeDb();
    state.room = makeRoom();
    state.client.auth.onAuthStateChange((_event, session) => {
      const next=session?.user||null;
      if(state.user?.id!==next?.id){location.reload();return;}
      state.user=next;
      renderAccountWidget();
    });
    if (state.user) {
      await ensureProfile().catch(() => {});
      await syncCharacters().catch(error => setAccountStatus('Conta conectada; sincronização pendente: ' + error.message, true));
    }
    return state;
  }

  state.ready = state.ready || loadConfig();
  state.ready.catch(error => { setTimeout(() => setAccountStatus('Supabase não configurado: ' + (error.message || 'verifique a configuração.'), true), 0); });

  function requireUser() {
    if (!state.user) throw err('Entre em uma conta para usar a sincronização e as mesas online.', 'sem_conta');
    return state.user;
  }

  async function ensureProfile() {
    const user = requireUser();
    const { data, error } = await state.client.from('profiles').select('id').eq('id', user.id).maybeSingle();
    if (error) throw error;
    if (!data) {
      const nickname = user.user_metadata && user.user_metadata.nickname || (user.email || 'Jogador').split('@')[0];
      const result = await state.client.from('profiles').upsert({ id: user.id, apelido: nickname }).select().single();
      if (result.error) throw result.error;
    }
  }

  function snapshotDoc(data) {
    return { exists: data != null, data: () => clone(data) };
  }
  function snapshotCollection(rows) {
    return { docs: (rows || []).map(row => ({ id: row.id, data: () => clone(row.data) })) };
  }

  function parsePath(path) {
    const parts = String(path || '').split('/').filter(Boolean);
    if (parts[0] === 'perfil' && parts.length === 2) return { kind: 'profile', id: parts[1] };
    if (parts[0] === 'fichas' && parts.length === 4 && parts[2] === 'p') return { kind: 'character', owner: parts[1], id: parts[3] };
    if (parts[0] === 'mestres' && parts.length === 4 && parts[2] === 'mesas') return { kind: 'campaign', owner: parts[1], code: parts[3] };
    return { kind: 'document', path: String(path) };
  }

  // Dono da linha em rpg_documents: jogos/{id}, pj/{id} e mestres/{id}/... pertencem
  // ao id do caminho; o resto é do usuário atual.
  function docOwner(path, user) {
    const parts = String(path || '').split('/');
    if ((parts[0] === 'jogos' || parts[0] === 'pj' || parts[0] === 'mestres') && parts[1]) return parts[1];
    return user.id;
  }
  const missingFn = error => !!error && (error.code === 'PGRST202' || error.code === '42883' || /could not find the function|does not exist/i.test(error.message || ''));

  async function getDoc(path) {
    const user = requireUser();
    const p = parsePath(path);
    if (p.kind === 'profile') {
      const { data, error } = await state.client.from('profiles').select('*').eq('id', p.id).maybeSingle();
      if (error) throw error;
      return snapshotDoc(data && { apelido: data.apelido, foto: data.foto, icone: data.icone, updated_at: data.updated_at });
    }
    if (p.kind === 'character') {
      const { data, error } = await state.client.from('characters').select('data').eq('owner_id', p.owner).eq('id', p.id).maybeSingle();
      if (error) throw error;
      return snapshotDoc(data && data.data);
    }
    if (p.kind === 'campaign') {
      if (p.owner !== user.id) {
        const rpc = await state.client.rpc('get_campaign', { p_owner: p.owner, p_code: p.code });
        if (!rpc.error) return snapshotDoc(rpc.data);
        if (!missingFn(rpc.error)) throw rpc.error;
        // Banco ainda sem a migração R15: cai na leitura antiga.
      }
      const { data, error } = await state.client.from('campaigns').select('data').eq('owner_id', p.owner).eq('invite_code', p.code).maybeSingle();
      if (error) throw error;
      return snapshotDoc(data && data.data);
    }
    const ownerId = docOwner(p.path, user);
    const { data, error } = await state.client.from('rpg_documents').select('data').eq('owner_id', ownerId).eq('path', p.path).maybeSingle();
    if (error) throw error;
    return snapshotDoc(data && data.data);
  }

  async function setDoc(path, value, merge) {
    const user = requireUser();
    const p = parsePath(path);
    const payload = clone(value || {});
    if (p.kind === 'profile') {
      if (p.id !== user.id) throw err('Você só pode editar seu próprio perfil.', 'permission_denied');
      const row = { id: user.id, apelido: payload.apelido || payload.nickname || '', foto: payload.foto || null, icone: payload.icone || null, updated_at: new Date().toISOString() };
      const { error } = await state.client.from('profiles').upsert(row);
      if (error) throw error;
      return;
    }
    if (p.kind === 'character') {
      if (p.owner !== user.id) throw err('Você só pode salvar suas próprias fichas.', 'permission_denied');
      const existing = merge ? await getDoc(path) : null;
      const data = merge && existing && existing.exists ? Object.assign({}, existing.data(), payload) : payload;
      const row = { id: p.id, owner_id: user.id, name: data.meta?.nome || data.name || data.nome || data.v && data.v.Texto16 || 'Personagem sem nome', data, summary: data.meta || data.summary || {}, updated_at: new Date().toISOString() };
      const { error } = await state.client.from('characters').upsert(row, { onConflict: 'owner_id,id' });
      if (error) throw error;
      return;
    }
    if (p.kind === 'campaign') {
      if (p.owner !== user.id) throw err('Somente o mestre pode alterar os dados principais da mesa.', 'permission_denied');
      let data = payload;
      if (merge) { const old = await getDoc(path); data = Object.assign({}, old.data() || {}, payload); }
      const row = { owner_id: user.id, invite_code: p.code, name: data.nome || 'Mesa', is_public: !!(data.meta && data.meta.publica), data, updated_at: new Date().toISOString() };
      const { error } = await state.client.from('campaigns').upsert(row, { onConflict: 'owner_id,invite_code' });
      if (error) throw error;
      return;
    }
    const ownerId = docOwner(p.path, user);
    if (p.path.startsWith('mestres/') && ownerId !== user.id) throw err('Somente o mestre pode alterar os dados da mesa.', 'permission_denied');
    const existing = merge ? await getDoc(path) : null;
    const data = merge && existing && existing.exists ? Object.assign({}, existing.data(), payload) : payload;
    const { error } = await state.client.from('rpg_documents').upsert({ owner_id: ownerId, path: p.path, data, updated_at: new Date().toISOString() }, { onConflict: 'owner_id,path' });
    if (error) throw error;

  }

  async function deleteDoc(path) {
    const user = requireUser();
    const p = parsePath(path);
    if (p.kind === 'profile') {
      if (p.id !== user.id) throw err('Sem permissão.', 'permission_denied');
      const { error } = await state.client.from('profiles').delete().eq('id', user.id); if (error) throw error; return;
    }
    if (p.kind === 'character') {
      const { error } = await state.client.from('characters').delete().eq('owner_id', user.id).eq('id', p.id); if (error) throw error; return;
    }
    if (p.kind === 'campaign') {
      const { error } = await state.client.from('campaigns').delete().eq('owner_id', user.id).eq('invite_code', p.code); if (error) throw error; return;
    }
    const ownerId = docOwner(p.path, user);
    if (ownerId !== user.id) throw err('Sem permissão.', 'permission_denied');
    const { error } = await state.client.from('rpg_documents').delete().eq('owner_id', ownerId).eq('path', p.path);
    if (error) throw error;
  }

  async function updateDoc(path, patch) { return setDoc(path, patch, true); }

  async function getCollection(path) {
    requireUser();
    const parts = String(path).split('/').filter(Boolean);
    let rows = [];
    if (parts[0] === 'perfil' && parts.length === 1) {
      const { data, error } = await state.client.from('profiles').select('*'); if (error) throw error;
      rows = (data || []).map(row => ({ id: row.id, data: { apelido: row.apelido, foto: row.foto, icone: row.icone } }));
    } else if (parts[0] === 'fichas' && parts.length === 3 && parts[2] === 'p') {
      // Normaliza fichas do guia V11 e fichas legadas para o formato consumido pela mesa.
      // O guia pode salvar o JSON V11 em `dados` e os campos AcroForm legados em `vf`.
      // Mesclamos as duas fontes para completar campos ausentes sem sobrescrever
      // valores legados já calculados pelo emulador da ficha.
      const { data, error } = await state.client.from('characters')
        .select('id,data,summary,name,updated_at')
        .eq('owner_id', parts[1]);
      if (error) throw error;

      rows = (data || []).map(row => {
        const payload = row.data && typeof row.data === 'object' ? clone(row.data) : {};
        let raw = payload;

        if (typeof payload.dados === 'string') {
          try {
            const parsed = JSON.parse(payload.dados);
            if (parsed && typeof parsed === 'object') raw = parsed;
          } catch (_) {
            // Preserva o conteúdo original; a validação da mesa exibirá erro se necessário.
          }
        }

        const values = raw && raw.v && typeof raw.v === 'object'
          ? raw.v
          : (raw && typeof raw === 'object' ? raw : {});
        const legacyValues = payload.vf && typeof payload.vf === 'object'
          ? payload.vf
          : {};
        // Os valores AcroForm têm precedência; o JSON V11 completa somente lacunas.
        const vf = { ...values };
        for (const [key,value] of Object.entries(legacyValues)) {
          if (value == null || String(value).trim() === '') continue;
          if (['HP','SP','ENERRGIA','DANO','CURA','SVL','DANOextra','CURAextra','SVLextra','DANOT','CURAT','SVLT'].includes(key) && !(parseFloat(value)>0) && parseFloat(values[key])>0) continue;
          vf[key]=value;
        }
        vf._dom=raw.sup || vf._dom || null;
        vf._slots=raw.slots || payload.slots || vf._slots || [];

        const existingMeta = payload.meta && typeof payload.meta === 'object'
          ? payload.meta
          : {};
        const summary = row.summary && typeof row.summary === 'object'
          ? row.summary
          : {};
        const timestamp = row.updated_at
          ? new Date(row.updated_at).getTime()
          : Number(payload.t || existingMeta.t || Date.now());

        const meta = Object.assign({}, existingMeta, summary, {
          id: row.id,
          nome: summary.nome || summary.name || existingMeta.nome ||
            row.name || values.Texto16 || legacyValues.Texto16 ||
            'Personagem sem nome'
        });

        const dados = typeof payload.dados === 'string'
          ? payload.dados
          : JSON.stringify(raw);

        return {
          id: row.id,
          data: Object.assign({}, payload, {
            meta,
            dados,
            vf,
            t: Number(payload.t || meta.t || timestamp || Date.now())
          })
        };
      });
    } else if (parts[0] === 'mestres' && parts.length === 3 && parts[2] === 'mesas') {
      const rpc = await state.client.rpc('list_campaigns', { p_owner: parts[1] });
      if (!rpc.error) rows = (rpc.data || []).map(row => ({ id: row.invite_code, data: row.resumo }));
      else if (missingFn(rpc.error)) {
        const { data, error } = await state.client.from('campaigns').select('invite_code,data').eq('owner_id', parts[1]); if (error) throw error;
        rows = (data || []).map(row => ({ id: row.invite_code, data: row.data }));
      } else throw rpc.error;
    } else if (parts[0] === 'jogos' && parts.length === 1) {
      const { data, error } = await state.client.from('rpg_documents').select('path,data').like('path', 'jogos/%'); if (error) throw error;
      rows = (data || []).map(row => ({ id: row.path.split('/')[1], data: row.data }));
    } else {
      const { data, error } = await state.client.from('rpg_documents').select('path,data').like('path', String(path).replace(/%/g, '\\%') + '/%'); if (error) throw error;
      rows = (data || []).map(row => ({ id: row.path.split('/').pop(), data: row.data }));
    }
    return snapshotCollection(rows);
  }

  function subscribeTable(table, callback, filter, onStatus) {
    const channel = state.client.channel('db-' + table + '-' + Math.random().toString(36).slice(2), { config: { private: false } });
    channel.on('postgres_changes', Object.assign({ event: '*', schema: 'public', table }, filter ? { filter } : {}), callback)
      .subscribe(status => { if (onStatus) onStatus(status); });
    return () => state.client.removeChannel(channel);
  }
  // Jogadores não leem a tabela de campanhas: o banco avisa pelo canal sync:{código}.
  function subscribeSync(code, callback, onStatus) {
    const channel = state.client.channel('sync:' + code, { config: { private: true } });
    channel.on('broadcast', { event: 'campaign' }, callback)
      .subscribe(status => { if (onStatus) onStatus(status); });
    return () => state.client.removeChannel(channel);
  }
  // Uma busca por vez; se chegar aviso no meio, busca de novo ao terminar.
  function refresher(load, callback, onError) {
    let stopped = false, busy = false, again = false;
    const run = async () => {
      if (stopped) return;
      if (busy) { again = true; return; }
      busy = true;
      try {
        do {
          again = false;
          try { const value = await load(); if (!stopped) callback(value); }
          catch (error) { if (!stopped && onError) onError(error); }
        } while (again && !stopped);
      } finally { busy = false; }
    };
    run.stop = () => { stopped = true; };
    return run;
  }
  const filterValue = value => /^[\w:\/.@-]+$/.test(String(value || '')) ? String(value) : null;

  function makeDb() {
    return {
      doc(path) {
        return {
          get: () => getDoc(path),
          set: value => setDoc(path, value, false),
          update: value => updateDoc(path, value),
          delete: () => deleteDoc(path),
          onSnapshot(callback, onError) {
            const p = parsePath(path);
            const table = p.kind === 'profile' ? 'profiles' : p.kind === 'character' ? 'characters' : p.kind === 'campaign' ? 'campaigns' : 'rpg_documents';
            let timer = null;
            const refresh = refresher(() => getDoc(path), callback, onError);
            const onStatus = status => {
              if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') && !timer)
                timer = setInterval(refresh, 4000);
              if (status === 'SUBSCRIBED' && timer) { clearInterval(timer); timer = null; }
            };
            let stopRealtime;
            if (p.kind === 'campaign' && state.user && p.owner !== state.user.id) {
              stopRealtime = subscribeSync(p.code, refresh, onStatus);
            } else {
              const key = p.kind === 'profile' ? ['id', p.id] : p.kind === 'character' ? ['owner_id', p.owner]
                : p.kind === 'campaign' ? ['invite_code', p.code] : ['path', p.path];
              const value = filterValue(key[1]);
              stopRealtime = subscribeTable(table, refresh, value ? key[0] + '=eq.' + value : null, onStatus);
            }
            refresh();
            return () => { refresh.stop(); if (timer) clearInterval(timer); stopRealtime(); };
          }
        };
      },
      collection(path) {
        return {
          get: () => getCollection(path),
          onSnapshot(callback, onError) {
            const parts = String(path).split('/').filter(Boolean);
            const table = parts[0] === 'perfil' ? 'profiles' : parts[0] === 'fichas' ? 'characters' : parts[0] === 'mestres' ? 'campaigns' : 'rpg_documents';
            let timer = null;
            const refresh = refresher(() => getCollection(path), callback, onError);
            const owner = (parts[0] === 'fichas' || parts[0] === 'mestres') && filterValue(parts[1]);
            const stopRealtime = subscribeTable(table, refresh, owner ? 'owner_id=eq.' + owner : null, status => {
              if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') && !timer)
                timer = setInterval(refresh, 5000);
              if (status === 'SUBSCRIBED' && timer) { clearInterval(timer); timer = null; }
            });
            refresh();
            return () => { refresh.stop(); if (timer) clearInterval(timer); stopRealtime(); };
          }
        };
      },
      // Mesas visíveis (próprias, públicas e onde é membro) numa consulta só.
      listCampaigns: async () => {
        requireUser();
        const { data, error } = await state.client.rpc('list_campaigns', { p_owner: null });
        if (error) throw error;
        return data || [];
      },
      profiles: async ids => {
        requireUser();
        const list = [...new Set((ids || []).filter(Boolean))];
        if (!list.length) return {};
        const { data, error } = await state.client.from('profiles').select('id,apelido,foto,icone').in('id', list);
        if (error) throw error;
        return Object.fromEntries((data || []).map(row => [row.id, { apelido: row.apelido, foto: row.foto, icone: row.icone }]));
      },
      joinCampaign: async (masterId, code) => {
        requireUser();
        const { data, error } = await state.client.rpc('join_campaign', { p_master_id: masterId, p_invite_code: code });
        if (error) throw error;
        return data;
      },
      findCampaignByCode: async code => {
        requireUser();
        const { data, error } = await state.client.rpc('find_campaign_by_code', { p_invite_code: String(code || '').trim().toUpperCase() });
        if (error) throw error;
        return Array.isArray(data) ? data[0] || null : data || null;
      }
    };
  }

  function makeRoom() {
    return {
      async join(topic) {
        requireUser();
        const channel = state.client.channel(topic, { config: { private: true, broadcast: { self: true }, presence: { key: state.user.id } } });
        const listeners = new Map(), peerListeners=new Set();
        const tab = crypto.randomUUID();
        // secure = o banco tem room_send (R15). Sem a migração, volta ao envio direto antigo.
        let secure = true;
        // Bind before subscribing. The UI may install multiple listeners per event.
        for(const event of ['fx','pedido','pedido-fim','pj-state']){
          const handlers=new Set();
          listeners.set(event,handlers);
          channel.on('broadcast',{event}, message=>{
            const packet=message.payload||{}, by=packet.by||message.user_id||'';
            const data=packet.data!==undefined?packet.data:packet;
            // Estado da mesa, pedido de defesa e fim de pedido só valem se vierem do mestre.
            if(secure&&!packet.mestre&&(event==='pedido-fim'||(event==='fx'&&data&&typeof data==='object'&&('st' in data||'def' in data))))return;
            const envelope={by,peer:packet.peer||by,mestre:!!packet.mestre,data,
              sameTab:packet.tab?packet.tab===tab:by===state.user.id};
            for(const fn of handlers){
              try{fn(envelope)}catch(error){console.warn('Falha ao exibir evento da mesa',event,error)}
            }
          });
        }
        channel.on('presence',{event:'sync'},()=>{for(const publish of peerListeners)publish()});
        const statusListeners = new Set();
        let currentStatus = 'JOINING';
        const room = {
          get status() { return currentStatus; },
          onStatus(callback) {
            if (typeof callback !== 'function') return () => {};
            statusListeners.add(callback);
            try { callback(currentStatus); } catch (error) { console.warn('Room status callback failed:', error); }
            return () => statusListeners.delete(callback);
          },
          on(event, callback) {
            listeners.get(event)?.add(callback);
            return room;
          },
          async emit(event, payload) {
            if (secure) {
              const { error } = await state.client.rpc('room_send', { p_topic: topic, p_event: event, p_payload: { tab, data: payload === undefined ? null : payload } });
              if (!error) return 'ok';
              if (!missingFn(error)) throw error;
              secure = false;
            }
            return channel.send({ type: 'broadcast', event, payload: { by: state.user.id, peer: state.user.id, tab, data: payload } });
          },
          onPeers(callback) {
            const publish = () => {
              const peers = [];
              const presence = channel.presenceState() || {};
              for (const [key, entries] of Object.entries(presence)) {
                const entry = Array.isArray(entries) ? entries[0] || {} : entries || {};
                peers.push({ by: entry.user_id || key, peer: entry.user_id || key, isMe: (entry.user_id || key) === state.user.id, guest: false, kind: 'user' });
              }
              callback({ peers });
            };
            peerListeners.add(publish);
            publish();
            return room;
          },
          async track(payload) { return channel.track(payload); },
          async leave() { return state.client.removeChannel(channel); }
        };
        try {
          await new Promise((resolve, reject) => {
            let settled = false;
            const timeout = setTimeout(() => {
              if (settled) return;
              settled = true;
              reject(err('O canal da mesa não respondeu em 12 segundos.', 'channel_timeout'));
            }, 12000);
            channel.subscribe(status => {
              currentStatus = status;
              statusListeners.forEach(callback => {
                try { callback(status); } catch (callbackError) { console.warn('Room status callback failed:', callbackError); }
              });
              if (settled) return;
              if (status === 'SUBSCRIBED') {
                settled = true;
                clearTimeout(timeout);
                resolve();
              } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
                settled = true;
                clearTimeout(timeout);
                reject(err('Não foi possível conectar ao canal privado da mesa (' + status + '). Confira o registro em campaign_members e as políticas de realtime.messages.', status));
              }
            });
          });
        } catch (error) {
          try { await state.client.removeChannel(channel); } catch (_) {}
          throw error;
        }
        try {
          await channel.track({ user_id: state.user.id, online_at: new Date().toISOString() });
        } catch (presenceError) {
          console.warn('Canal da mesa conectado, mas a presença falhou:', presenceError);
        }
        return room;
      }
    };
  }

  const legacyUser = {
    async id() { return requireUser().id; },
    async isOwner() { return false; },
    async profiles(ids) {
      requireUser();
      if (!ids || !ids.length) return {};
      const { data, error } = await state.client.from('profiles').select('id,apelido,foto,icone').in('id', ids);
      if (error) throw error;
      return Object.fromEntries((data || []).map(row => [row.id, { name: row.apelido || '', avatarUrl: row.foto || (row.icone ? 'icons/icon_' + row.icone + '.webp' : '') }]));
    },
    async can() { return !!state.user; }, async canEdit() { return !!state.user; },
    async me() { return { guest: false }; }
  };

  window.claude = window.claude || {};
  window.claude.use = async function (kind) {
    await state.ready;
    if (kind === 'db') { requireUser(); return state.db; }
    if (kind === 'user') { requireUser(); return legacyUser; }
    if (kind === 'room') { requireUser(); return state.room; }
    if (kind === 'sample' || kind === 'downloads') return null;
    return null;
  };

  window.orbKey = key => state.user ? 'perdedores:'+state.user.id+':'+key : key;
  window.orbError = e => setAccountStatus('Falha ao sincronizar. ' + (e.message||e), true);
  function localIndex() {
    try { const value = JSON.parse(localStorage.getItem(window.orbKey('perdedores_personagens_v1')) || '[]'); return Array.isArray(value) ? value : []; }
    catch (_) { return []; }
  }
  function writeIndex(value) { try { localStorage.setItem(window.orbKey('perdedores_personagens_v1'), JSON.stringify(value)); } catch (_) {} }
  function parseLocalCharacter(id) {
    try { return JSON.parse(localStorage.getItem(window.orbKey('perdedores_p_' + id)) || 'null'); } catch (_) { return null; }
  }
  async function upsertCharacter(id, serialized, summary) {
    const user = requireUser();
    let data; try { data = typeof serialized === 'string' ? JSON.parse(serialized) : clone(serialized); } catch (_) { data = { raw: serialized }; }
    const row = { id, owner_id: user.id, name: summary && summary.nome || data && data.v && data.v.Texto16 || 'Personagem sem nome', data, summary: summary || {}, updated_at: new Date().toISOString() };
    const { error } = await state.client.from('characters').upsert(row, { onConflict: 'owner_id,id' }); if (error) throw error;
  }
  const writes=new Map();
  function serialize(id,fn){
    const owner=state.user?.id;
    if(!owner)return Promise.resolve(false);
    const k=owner+':'+id;
    const job=(writes.get(k)||Promise.resolve()).catch(()=>{}).then(async()=>{
      await state.ready;
      if(state.user?.id!==owner)throw Error('Conta alterada. Reabra sua ficha.');
      return fn(owner)
    }).catch(e=>{window.orbError(e);throw e});
    writes.set(k,job);
    const clear=()=>{if(writes.get(k)===job)writes.delete(k)};
    job.then(clear,clear);return job
  }
  function saveCharacter(id,serialized,summary,vf){
    return serialize(id,async owner=>{
      const data={dados:serialized,meta:summary,vf:vf||{},t:summary.t||Date.now()};
      await upsertCharacter(id,data,summary);
      localStorage.setItem('sent:'+owner+':'+id,'1');
      setAccountStatus('Ficha sincronizada na nuvem.');
    });
  }
  function deleteCharacter(id){
    return serialize(id,async owner=>{
      const {error}=await state.client.from('characters').delete().eq('owner_id',owner).eq('id',id);
      if(error)throw error;
      localStorage.removeItem('sent:'+owner+':'+id)
    });
  }
  async function syncCharacters(){
    const owner=requireUser().id;
    const {data:rows,error}=await state.client.from('characters').select('id,name,data,summary,updated_at').eq('owner_id',owner);
    if(error)throw error;
    if(state.user?.id!==owner)return;
    const index=new Map(localIndex().map(x=>[x.id,x]));
    const ids=new Set(rows.map(r=>r.id));
    for(const [id] of index)if(!ids.has(id)&&localStorage.getItem('sent:'+owner+':'+id))index.delete(id);
    const quebradas=[];
    for(const r of rows){
      try{
        const t=Date.parse(r.updated_at)||0;
        if(index.has(r.id)&&Number(index.get(r.id).t)>t)continue;
        const serialized=typeof r.data?.dados==='string'?r.data.dados:JSON.stringify(r.data);
        const raw=JSON.parse(serialized);
        localStorage.setItem(window.orbKey('perdedores_p_'+r.id),serialized);
        localStorage.setItem('sent:'+owner+':'+r.id,'1');
        index.set(r.id,{...r.data?.meta,...r.summary,id:r.id,nome:r.summary?.nome||r.data?.meta?.nome||raw?.v?.Texto16||r.name,t})
      }catch(error){quebradas.push(r.name||r.id);console.warn('Ficha com dados inválidos ignorada:',r.id,error)}
    }
    writeIndex([...index.values()].sort((a,b)=>b.t-a.t));
    setAccountStatus('Fichas sincronizadas ('+(rows.length-quebradas.length)+' na nuvem).'+(quebradas.length?' Não consegui abrir: '+quebradas.join(', ')+'.':''),!!quebradas.length);
  }

  function setAccountStatus(message, isError) {
    const node = document.getElementById('ps-account-status') || window.orbProfile?.status;
    if (node) { node.textContent = message; node.dataset.error = isError ? '1' : '0'; }
  }

  function renderAccountWidget() {
    const host = document.getElementById('ps-account-widget') || window.orbProfile?.widget;
    if (!host) return;
    const user = state.user;
    if (user) {
      const nickname = user.user_metadata && user.user_metadata.nickname || user.email || 'Jogador';
      host.innerHTML = `<span class="ps-account-name">${escapeHtml(nickname)}</span><button type="button" class="btn ghost sm" id="ps-account-manage">Conta</button><button type="button" class="btn ghost sm" id="ps-account-out">Sair</button>`;
      host.querySelector('#ps-account-manage').onclick = () => openAuthDialog('profile');
      host.querySelector('#ps-account-out').onclick = async () => { await state.client.auth.signOut(); location.reload(); };
    } else {
      host.innerHTML = '<button type="button" class="btn primary" id="ps-account-login">Entrar / Criar conta</button><span class="ps-local-label">Modo local</span>';
      host.querySelector('#ps-account-login').onclick = () => openAuthDialog('login');
    }
  }
  function escapeHtml(value) { return String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }

  function openAuthDialog(mode) {
    let modal = document.getElementById('ps-auth-modal');
    if (!modal) {
      modal = document.createElement('div'); modal.id = 'ps-auth-modal'; modal.className = 'ps-auth-overlay'; document.body.appendChild(modal);
    }
    const isProfile = mode === 'profile' && state.user;
    modal.innerHTML = `<section class="ps-auth-card" role="dialog" aria-modal="true"><button type="button" class="ps-auth-close" id="ps-auth-close" aria-label="Fechar">×</button><p class="ps-auth-kicker">PERDEDORES · CONTA</p><h2>${isProfile ? 'Seu perfil' : 'Entre ou crie sua conta'}</h2><p class="ps-auth-copy">${isProfile ? 'Seu perfil identifica você nas mesas.' : 'Entre para salvar suas fichas na nuvem e participar de mesas online. Você também pode continuar usando o modo local.'}</p><form id="ps-auth-form">${isProfile ? `<label>Apelido<input name="nickname" maxlength="32" value="${escapeHtml(state.user.user_metadata && state.user.user_metadata.nickname || '')}" required></label>` : `<div id="ps-auth-tabs"><button type="button" data-mode="login" class="${mode === 'login' ? 'active' : ''}">Entrar</button><button type="button" data-mode="signup" class="${mode === 'signup' ? 'active' : ''}">Criar conta</button></div><label id="ps-nickname-wrap" ${mode === 'signup' ? '' : 'hidden'}>Apelido<input name="nickname" maxlength="32" autocomplete="nickname"></label><label>E-mail<input name="email" type="email" autocomplete="email" required></label><label>Senha<input name="password" type="password" minlength="6" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required></label>`}<p id="ps-auth-error" role="alert"></p><button class="ps-auth-submit" type="submit">${isProfile ? 'Salvar perfil' : mode === 'signup' ? 'Criar conta' : 'Entrar'}</button></form><button type="button" id="ps-auth-local" class="ps-auth-local">Continuar sem conta (modo local)</button><small>As fichas locais serão preservadas e mescladas com as fichas da nuvem ao entrar.</small></section>`;
    modal.hidden = false;
    document.getElementById('ps-auth-close').onclick = () => { modal.hidden = true; };
    document.getElementById('ps-auth-local').onclick = () => { modal.hidden = true; };
    modal.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => openAuthDialog(button.dataset.mode));
    document.getElementById('ps-auth-form').onsubmit = async event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget); const errorNode = document.getElementById('ps-auth-error');
      const submit = event.currentTarget.querySelector('[type="submit"]'); submit.disabled = true; errorNode.textContent = '';
      try {
        if (isProfile) {
          const nickname = String(form.get('nickname') || '').trim();
          const { error } = await state.client.auth.updateUser({ data: { nickname } }); if (error) throw error;
          const { error: profileError } = await state.client.from('profiles').upsert({ id: state.user.id, apelido: nickname }); if (profileError) throw profileError;
        } else if (mode === 'signup') {
          const { data, error } = await state.client.auth.signUp({ email: String(form.get('email')).trim(), password: String(form.get('password')), options: { data: { nickname: String(form.get('nickname') || '').trim() } } });
          if (error) throw error;
          if (!data.session) { errorNode.textContent = 'Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre.'; submit.disabled = false; return; }
        } else {
          const { error } = await state.client.auth.signInWithPassword({ email: String(form.get('email')).trim(), password: String(form.get('password')) }); if (error) throw error;
        }
        await state.client.auth.getSession(); location.reload();
      } catch (error) { errorNode.textContent = error.message || 'Não foi possível concluir a operação.'; submit.disabled = false; }
    };
  }

  function installWidget() {
    if (!document.getElementById('ps-account-widget')) {
      const host = document.createElement('div'); host.id = 'ps-account-widget'; document.body.appendChild(host);
      const status = document.createElement('div'); status.id = 'ps-account-status'; status.setAttribute('aria-live', 'polite'); document.body.appendChild(status);
    }
    renderAccountWidget();
    window.orbHome?.();
  }

  const style = document.createElement('style');
  style.textContent = `body>#ps-account-widget,body>#ps-account-status{display:none}#ps-account-widget,#ps-account-status{position:static}#ps-account-widget{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#ps-account-status{color:#b5e891;font-size:13px;line-height:1.4;text-align:left;overflow-wrap:anywhere}#ps-account-status[data-error="1"]{color:#ffb3a8}.ps-auth-overlay{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,.78);display:grid;place-items:center;padding:18px}.ps-auth-overlay[hidden]{display:none}.ps-auth-card{position:relative;width:min(440px,100%);max-height:90vh;overflow:auto;background:#fff4dc;color:#2a0602;border:4px solid #0b0302;border-radius:14px;padding:24px;box-shadow:7px 7px 0 #0b0302;font-family:Barlow,Arial,sans-serif}.ps-auth-card h2{font:italic 32px Anton,Impact,sans-serif;text-transform:uppercase;margin:4px 0}.ps-auth-kicker{color:#a52b16;letter-spacing:.16em;font-weight:800;font-size:11px}.ps-auth-copy{line-height:1.5}.ps-auth-close{position:absolute;right:12px;top:8px;border:0;background:none;font-size:28px;cursor:pointer;color:#2a0602}.ps-auth-card label{display:flex;flex-direction:column;gap:5px;margin:12px 0;font-weight:700}.ps-auth-card input{padding:11px;border:2px solid #2a0602;border-radius:7px;background:white;color:#2a0602;font:inherit}.ps-auth-submit{width:100%;padding:12px;background:#ffc23a;border:3px solid #0b0302;border-radius:8px;font-weight:900;cursor:pointer}.ps-auth-submit:disabled{opacity:.6}.ps-auth-local{width:100%;margin-top:10px;padding:8px;background:transparent;border:0;text-decoration:underline;cursor:pointer;color:#71301b}.ps-auth-card small{display:block;margin-top:12px;color:#6b4a34;line-height:1.4}#ps-auth-tabs{display:flex;gap:8px;margin:10px 0}#ps-auth-tabs button{flex:1;padding:8px;border:2px solid #2a0602;border-radius:7px;background:transparent;cursor:pointer;font-weight:800}#ps-auth-tabs button.active{background:#ffc23a}#ps-auth-error{color:#a20f0a;font-weight:700;min-height:18px}`;
  document.head.appendChild(style);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installWidget); else installWidget();

  window.PerdedoresSupabase = {
    ready: state.ready,
    get client() { return state.client; },
    get user() { return state.user; },
    saveCharacter, deleteCharacter, syncCharacters,
    async token() { try { await state.ready; const { data } = await state.client.auth.getSession(); return data.session && data.session.access_token || null; } catch (_) { return null; } },
    async saveProfile(profile) { await state.ready; const user = requireUser(); const { error } = await state.client.from('profiles').upsert({ id: user.id, apelido: profile.apelido || '', foto: profile.foto || null, icone: profile.icone || null }); if (error) throw error; },
    async joinCampaign(masterId, code) { await state.ready; return state.db.joinCampaign(masterId, code); },
    async findCampaignByCode(code) { await state.ready; return state.db.findCampaignByCode(code); }
  };
})();
