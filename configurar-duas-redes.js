(() => {
  let instance = 1;
  const id = "cpe-wifi-dashboard-radio";
  if (document.getElementById(id)) return;
  if (!document.querySelector(".left_plane") || !document.querySelector(".right_plane")) {
    alert("Abra a página de gerenciamento do CPE antes de executar o favorito.");
    return;
  }
  const host = document.createElement("div");
  host.id = id;
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      :host{position:fixed;right:16px;bottom:16px;z-index:2147483647;color:#14243a;font:14px system-ui}
      section{width:min(420px,calc(100vw - 32px));max-height:88vh;overflow:auto;background:#f4f7fc;border:1px solid #d9e3f0;border-radius:20px;box-shadow:0 15px 45px #14243a45}
      header{display:flex;justify-content:space-between;align-items:center;background:#12243e;color:white;padding:16px 18px;font-size:17px}
      #network-state{padding:9px 11px;margin-bottom:10px;border-radius:9px;background:#e6eef9;color:#183c67;font-weight:650}
      main{padding:14px} .toolbar{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px}
      button,input,select{font:inherit;box-sizing:border-box;border-radius:9px;padding:8px 10px}
      button{border:1px solid #c9d7e9;background:white;color:#183c67;cursor:pointer;font-weight:600}
      button:hover:not(:disabled){filter:brightness(.96)} button:disabled{opacity:.55;cursor:wait}
      button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #387edc;outline-offset:2px}
      #save1,#save5,#join{background:#225fb1;color:white;border-color:#225fb1}
      #close{background:transparent;color:white;border:0;font-size:22px;padding:0 5px}
      details{background:white;border:1px solid #dbe4f0;border-radius:14px;margin-bottom:10px;padding:12px}
      summary{cursor:pointer;font-weight:700}
      .badge{float:right;border-radius:20px;padding:2px 8px;background:#edf1f7;color:#415a77;font-size:12px}
      .badge[data-visibility=visible]{background:#dff5e8;color:#155a3d}
      .badge[data-visibility=hidden]{background:#fff0d5;color:#764607}
      label{display:block;margin-top:9px;font-size:13px;font-weight:600}
      input,select{display:block;width:100%;margin-top:4px;border:1px solid #bccce0;background:#fff;color:inherit}
      small{display:block;margin-top:5px} #save1,#save5{margin-top:10px}
      p{margin:10px 0 0;padding:9px;border-radius:8px;background:#e7eef8}
      ul{padding-left:20px;margin:7px 0 0} li{margin:4px 0;padding:2px}
      [aria-pressed=true]{background:#225fb1;color:white;border-color:#225fb1}
      .radio-save{margin-top:10px} input::placeholder{color:#64748b}
      [data-state=ok]{background:#e3f7eb;color:#10543a}
      [data-state=error]{background:#fce8e8;color:#8a2020}
      [data-state=pending]{background:#fff1d6;color:#694310}
    </style>
    <section aria-label="Gerenciar redes Wi-Fi">
      <header><strong>Redes Wi-Fi do CPE</strong><button id="close" aria-label="Fechar">×</button></header>
      <main>
        <div id="network-state" role="status" aria-live="polite">Consultando nomes das redes…</div>
        <div class="toolbar"><button id="join" type="button">Unificar nomes</button><button id="split" type="button">Desunificar nomes</button><button id="refresh" type="button">Consultar redes</button></div>
        <nav class="toolbar" aria-label="Seções do dashboard"><button id="wifi-tab" aria-pressed="true">Redes</button><button id="radio-tab" aria-pressed="false">Rádio</button></nav>
        <form id="wifi-form">
          <details open>
            <summary>Rede de 2,4 GHz <span class="badge" id="badge1" aria-live="polite">Consultando…</span></summary>
            <label for="ssid1">Nome da rede</label><input id="ssid1">
            <label for="key1">Nova senha</label><input id="key1" type="password" autocomplete="new-password" maxlength="63" placeholder="Deixe em branco para manter">
            <label for="visibility1">Visibilidade</label><select id="visibility1"><option value="">Manter como está</option><option value="visible">Visível na lista de Wi-Fi</option><option value="hidden">Invisível na lista de Wi-Fi</option></select>
            <small id="current1"></small><button id="save1" type="button">Salvar 2,4 GHz</button><ul id="results1" aria-live="polite"></ul>
          </details>
          <details open>
            <summary>Rede de 5 GHz <span class="badge" id="badge5" aria-live="polite">Consultando…</span></summary>
            <label for="ssid5">Nome da rede</label><input id="ssid5">
            <label for="key5">Nova senha</label><input id="key5" type="password" autocomplete="new-password" maxlength="63" placeholder="Deixe em branco para manter">
            <label for="visibility5">Visibilidade</label><select id="visibility5"><option value="">Manter como está</option><option value="visible">Visível na lista de Wi-Fi</option><option value="hidden">Invisível na lista de Wi-Fi</option></select>
            <small id="current5"></small><button id="save5" type="button">Salvar 5 GHz</button><ul id="results5" aria-live="polite"></ul>
          </details>

        </form>
        <div id="radio-panel" hidden></div>
        <p role="status">Carregando a configuração atual…</p>

      </main>
    </section>`;
  function status(message, state = "pending") {
    const output = root.querySelector("p");
    output.textContent = message;
    output.dataset.state = state;
    return state;
  }
  const visible = el => el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility === "visible";
  const enabled = el => !el.matches(":disabled,[aria-disabled=true],.eui-btn-disabled");
  const findRow = (pane, suffix) => {
    const path = "InternetGatewayDevice.LANDevice.1.WLANConfiguration." + instance + ".";
    const rows = [...pane.querySelectorAll("tbody tr")].filter(row =>
      visible(row) && [...row.cells].some(td => td.textContent.trim() === path + suffix));
    return rows.length === 1 ? rows[0] : null;
  };

  const left = document.querySelector(".left_plane");
  const right = document.querySelector(".right_plane");
  const activePane = () => [...right.querySelectorAll(".eui_tab_content.active")].find(visible);
  const button = (pane, name) => [...(pane?.querySelectorAll("button") ?? [])]
    .find(el => visible(el) && el.textContent.trim() === name);

  async function waitFor(check, message) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const result = check();
      if (result) return result;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(message);
  }

  async function openTab(pane, name) {
    const tab = [...pane.querySelectorAll(".eui_tab_title")]
      .find(el => visible(el) && el.textContent.trim() === name);
    if (!tab) throw new Error("Aba indisponível: " + name);
    if (!tab.classList.contains("active")) tab.click();
    await waitFor(() => tab.classList.contains("active"), "A aba não abriu: " + name);
  }

  const nodeSelector = "li";
  const rowSelector = ":scope > .eui_tree_node_wrapper > .eui_tree_node_cont";
  function getNode(container, name, parent) {
    const candidates = [...container.querySelectorAll(nodeSelector)].filter(node => {
      const row = node.querySelector(rowSelector);
      const text = row?.querySelector(".eui_tree_text");
      return (!parent || node.parentElement.closest("li") === parent) &&
        text && visible(text) && text.textContent.trim() === name;
    });
    return candidates.length === 1 ? candidates[0] : null;
  }

  function matchesBand(value) {
    const normalized = (value ?? "").toLowerCase().replace(/\s/g, "").replace(",", ".");
    return normalized === (instance === 1 ? "2.4ghz" : "5ghz");
  }

  async function loadWifi() {
    if (!left || !right) throw new Error("Execute na página de gerenciamento do CPE.");
    await openTab(right, "Parameter List");
    await openTab(left, "Advanced View");

    let node;
    for (const name of ["InternetGatewayDevice", "LANDevice", "1", "WLANConfiguration", String(instance)]) {
      const parent = node;
      if (parent?.classList.contains("eui_tree_collapsed")) {
        parent.querySelector(rowSelector)?.querySelector(".eui_tree_hit")?.click();
      }
      node = await waitFor(() => getNode(parent ?? left, name, parent),
        "Não foi possível abrir " + name + ". Confira se a busca da árvore está vazia.");
    }
    node.querySelector(rowSelector)?.querySelector("a.eui_tree_node_scroll")?.click();

    const get = await waitFor(() => {
      const pane = activePane();
      const control = button(pane, "Get Values");
      return control && enabled(control) && findRow(pane, "SSID") && control;
    }, "Get Values não ficou disponível na entrada selecionada.");
    get.click();

    await waitFor(() => {
      const pane = activePane();
      const field = pane && findRow(pane, "SSID")?.querySelector("input, select");
      const frequency = pane && findRow(pane, "X_T_SSID_Frequency");
      const loading = pane && [...pane.querySelectorAll(".wait_msg,[aria-busy=true]")]
        .some(el => visible(el) && (el.textContent.trim() || el.getAttribute("aria-busy") === "true"));
      return !loading && enabled(get) && field?.value && matchesBand(frequency?.cells[frequency.cells.length - 1]?.textContent);
    }, "O painel não mostrou os valores da entrada selecionada.");
  }

  function fieldFor(suffix) {
    const pane = activePane();
    return pane && findRow(pane, suffix)?.querySelector("input, select");
  }

  function loading(pane) {
    return [...(pane?.querySelectorAll(".wait_msg,[aria-busy=true]") ?? [])]
      .some(el => visible(el) && (el.textContent.trim() || el.getAttribute("aria-busy") === "true"));
  }

  async function verify(suffix, expected) {
    const pane = activePane();
    const get = await waitFor(() => {
      const control = button(activePane(), "Get Values");
      return control && enabled(control) && !loading(activePane()) && control;
    }, "Apply acionado, mas Get Values ficou indisponível para confirmar.");
    const initialField = fieldFor(suffix);
    let refreshed = false;
    const observer = new MutationObserver(entries => {
      if (entries.some(entry => entry.type === "childList" &&
        [...entry.addedNodes].some(node => node.nodeType === 1 &&
          (node.matches("tr, tbody, table, .eui-table-container") ||
           node.querySelector("tbody tr"))))) refreshed = true;
    });
    observer.observe(pane ?? right, { childList: true, subtree: true });
    try {
      get.click();
      await waitFor(() => {
        const current = fieldFor(suffix);
        const control = button(activePane(), "Get Values");
        return current && control && enabled(control) && !loading(activePane()) &&
          (refreshed || current !== initialField);
      }, "Apply acionado, mas o painel não confirmou uma resposta nova de Get Values.");
      const actual = fieldFor(suffix)?.value;
      if (suffix === "KeyPassphrase" && (!actual || /^[*•●]+$/.test(actual))) {
        return status("Senha enviada. O CPE oculta a senha na consulta, então o painel não consegue confirmar o valor salvo.");
      }
      const equal = ["SSIDAdvertisementEnabled", "AutoChannelEnable"].includes(suffix) ? advertisement(actual) === advertisement(expected) : actual === expected;
      if (!equal) {
        return status("O CPE retornou um valor diferente do solicitado.", "error");
      }
      return status("Alteração confirmada pelo Get Values.", "ok");
    } finally {
      observer.disconnect();
    }
  }

  async function change(suffix, next) {
    const pane = activePane();
    const field = fieldFor(suffix);
    const freq = pane && findRow(pane, "X_T_SSID_Frequency");
    const band = freq && [...freq.cells].at(-1)?.textContent.trim();
    if (!field || field.disabled || field.readOnly || !matchesBand(band)) {
      throw new Error("O parâmetro editável não foi encontrado na entrada selecionada.");
    }
    const previous = field.value;
    if (suffix !== "KeyPassphrase" && previous === next) {
      return status("A consulta já mostra o valor solicitado.", "ok");
    }
    const apply = [...pane.querySelectorAll("button")].filter(el =>
      visible(el) && el.textContent.trim() === "Apply");
    if (apply.length !== 1) throw new Error("Não foi possível identificar o botão Apply.");

    const prototype = field instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setValue = Object.getOwnPropertyDescriptor(prototype, "value").set;
    function setField(value) {
      setValue.call(field, value);
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.dispatchEvent(new Event("change", { bubbles: true }));
    }
    setField(next);
    if (!field.isConnected || field.value !== next || !apply[0].isConnected || !enabled(apply[0])) {
      if (field.isConnected && field.value === next) setField(previous);
      throw new Error("O painel não liberou a aplicação automática.");
    }
    apply[0].click();
    status("Alteração enviada. Consultando o CPE para conferir…");
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      return await verify(suffix, next);
    } catch (error) {
      return status(error.message, "pending");
    }
  }

  const form = root.querySelector("form");
  form.onsubmit = event => event.preventDefault();

  function report(net, parameter, message, state) {
    const item = document.createElement("li");
    item.textContent = parameter + " — " + message;
    item.dataset.state = state;
    net.results.append(item);
  }
  const refresh = root.querySelector("#refresh");
  const join = root.querySelector("#join");
  const split = root.querySelector("#split");
  const networks = [[1, "2,4 GHz"], [5, "5 GHz"]].map(([number, band]) => ({
    number, band,
    name: root.querySelector("#ssid" + number),
    key: root.querySelector("#key" + number),
    visibility: root.querySelector("#visibility" + number),
    current: root.querySelector("#current" + number),
    save: root.querySelector("#save" + number),
    results: root.querySelector("#results" + number),
    badge: root.querySelector("#badge" + number),
    original: null
  }));

  const radioFields = [
    { key: "X_T_SSID_Bandwidth", label: "Largura de banda", supported: "X_T_SSID_BandwidthSupported" },
    { key: "AutoChannelEnable", label: "Canal automático" },
    { key: "Channel", label: "Canal Wi-Fi", supported: "PossibleChannels" },
    { key: "Standard", label: "Modo Wi-Fi (padrão 802.11)", supported: "PossibleStandards" }
  ];
  const radioPanel = root.querySelector("#radio-panel");
  const wifiTab = root.querySelector("#wifi-tab");
  const radioTab = root.querySelector("#radio-tab");

  function openRadio(open) {
    form.hidden = open;
    radioPanel.hidden = !open;
    radioTab.setAttribute("aria-pressed", String(open));
    wifiTab.setAttribute("aria-pressed", String(!open));
  }
  wifiTab.onclick = () => openRadio(false);
  radioTab.onclick = () => openRadio(true);

  for (const net of networks) {
    const card = document.createElement("details");
    card.open = true;
    const title = document.createElement("summary");
    title.textContent = "Rádio de " + net.band;
    card.append(title);
    net.radio = radioFields.map(field => {
      const label = document.createElement("label");
      const input = document.createElement("select");
      const hint = document.createElement("small");
      label.textContent = field.label;
      label.append(input, hint);
      card.append(label);
      return { ...field, input, hint, current: null };
    });
    net.radioSave = document.createElement("button");
    net.radioSave.className = "radio-save";
    net.radioSave.textContent = "Salvar rádio de " + net.band;
    net.radioSave.onclick = () => saveRadio(net);
    net.radioResults = document.createElement("ul");
    net.radioResults.setAttribute("aria-live", "polite");
    card.append(net.radioSave, net.radioResults);
    radioPanel.append(card);
  }

  function supportedOptions(field, text) {
    const parts = text.split(/\s*[,;|\r\n]\s*/).map(part => part.trim()).filter(Boolean);
    if (field.key === "Channel") {
      return parts.flatMap(part => {
        const range = part.match(/^(\d{1,3})\s*[-–]\s*(\d{1,3})$/);
        // The CPE may report a 5 GHz span without specifying the valid steps.
        if (range && Number(range[1]) >= 1 && Number(range[2]) <= 14 &&
            Number(range[2]) >= Number(range[1])) {
          return Array.from({length: Number(range[2]) - Number(range[1]) + 1},
            (_, index) => String(Number(range[1]) + index));
        }
        return /^[1-9]\d{0,2}$/.test(part) ? [part] : [];
      });
    }
    if (field.key === "Standard") {
      return parts.filter(part => /^(?:802\.11)?(?:a|b|g|n|ac|ax|be)(?:[-+ /](?:a|b|g|n|ac|ax|be))*$/i.test(part));
    }
    return parts.filter(part => /^(?:auto|\d+(?:\s*mhz)?)$/i.test(part));
  }

  function readRadio(net) {
    for (const field of net.radio) {
      const pane = activePane();
      const input = fieldFor(field.key);
      const raw = input && !input.readOnly && !input.disabled ? input.value.trim() : "";
      const automatic = field.key === "AutoChannelEnable";
      field.current = automatic ? advertisement(raw) : raw;
      const supported = field.supported && findRow(pane, field.supported);
      const supportedCell = supported && [...supported.cells].at(-1);
      const sources = [
        supportedCell?.querySelector("input, textarea")?.value,
        supportedCell?.textContent,
        supportedCell?.getAttribute("title"),
        supportedCell?.querySelector("[title]")?.getAttribute("title")
      ].filter(Boolean);
      const nativeOptions = input?.tagName === "SELECT"
        ? [...input.options].filter(option => !option.disabled && option.value).map(option => option.value)
        : [...(input?.list?.options ?? [])].filter(option => !option.disabled && option.value).map(option => option.value);
      const values = automatic ? ["visible", "hidden"] : [...nativeOptions, ...sources.flatMap(source => supportedOptions(field, source))];
      const options = [...new Set([field.current, ...values].filter(Boolean))];
      field.adjustable = Boolean(field.current && options.some(value => value !== field.current));
      field.input.replaceChildren(...options.map(value => {
        const title = automatic ? (value === "visible" ? "Ativado" : "Desativado") : value;
        return new Option(value === field.current ? title + " (atual)" : title, value);
      }));
      if (!field.current) field.input.replaceChildren(new Option("Indisponível", ""));
      field.input.value = field.current;
      field.hint.textContent = !field.current ? "Valor editável indisponível."
        : !field.adjustable ? "O CPE não informou outras opções selecionáveis." : "";
    }
  }

  async function saveRadio(net) {
    if (net.radioSave.disabled) return;
    const changes = net.radio.filter(field => field.current && field.input.value.trim() !== field.current)
      .map(field => ({ field, value: field.input.value.trim() }));
    if (!changes.length) return status("Nenhuma alteração de rádio solicitada.", "ok");
    if (changes.some(({field, value}) => !value || (field.key === "Channel" && !/^[1-9]\d{0,2}$/.test(value)))) {
      return status("Preencha os campos alterados. O canal deve ser um número inteiro positivo.", "error");
    }
    const auto = net.radio.find(field => field.key === "AutoChannelEnable");
    if (changes.some(({field}) => field.key === "Channel") && auto.input.value === "visible") {
      return status("Desative o canal automático para escolher um canal manual.", "error");
    }

    net.radioResults.replaceChildren();
    setBusy(true);
    let autoFailed = false;
    let confirmed = 0;
    try {
      for (const { field, value } of changes) {
        instance = net.number;
        status("Consultando o rádio de " + net.band + "…");
        try {
          if (autoFailed && field.key === "Channel") throw new Error("A desativação do canal automático não foi confirmada.");
          await loadWifi();
          const desired = field.key === "AutoChannelEnable"
            ? advertisementValue(fieldFor(field.key)?.value ?? "", value) : value;
          if (await change(field.key, desired) === "ok") {
            field.current = value;
            for (const option of field.input.options) {
              option.textContent = option.textContent.replace(/ \(atual\)$/, "") + (option.value === value ? " (atual)" : "");
            }
            confirmed++;
          } else if (field.key === "AutoChannelEnable") {
            autoFailed = true;
          }
        } catch (error) {
          if (field.key === "AutoChannelEnable") autoFailed = true;
          status(error.message, "error");
        }
        const output = root.querySelector("p[role=status]");
        const row = document.createElement("li");
        row.textContent = field.label + " — " + output.textContent;
        row.dataset.state = output.dataset.state;
        net.radioResults.append(row);
      }
      status("Rádio de " + net.band + " · " + confirmed + " de " + changes.length + " alterações confirmadas.",
        confirmed === changes.length ? "ok" : "pending");
    } finally {
      setBusy(false);
    }
  }

  function advertisement(value) {
    const normalized = (value ?? "").trim().toLowerCase();
    if (["enable", "enabled", "true", "1"].includes(normalized)) return "visible";
    if (["disable", "disabled", "false", "0"].includes(normalized)) return "hidden";
    return "";
  }

  function advertisementValue(value, target) {
    const normalized = value.trim().toLowerCase();
    const pair = [
      ["enable", "disable", "Enable", "Disable"],
      ["enabled", "disabled", "Enabled", "Disabled"],
      ["true", "false", "true", "false"],
      ["1", "0", "1", "0"]
    ].find(options => options.slice(0, 2).includes(normalized));
    if (!pair) throw new Error("Formato da visibilidade não reconhecido.");
    return pair[target === "visible" ? 2 : 3];
  }

  function showVisibility(net, value, message) {
    net.badge.dataset.visibility = value;
    net.badge.textContent = message || ({
      visible: "Visível", hidden: "Invisível"
    }[value] ?? "Indisponível");
  }

  function updateNetworkState() {
    const [base, high] = networks;
    const state = root.querySelector("#network-state");
    if (!base.original?.name || !high.original?.name) {
      state.textContent = "Estado dos nomes sem confirmação";
      return;
    }
    state.textContent = base.original.name === high.original.name
      ? "Unificadas · mesmo nome"
      : "Separadas · nomes diferentes";
  }

  function setBusy(busy) {
    if (!busy) updateNetworkState();
    join.disabled = split.disabled = busy || networks.some(net => !net.original?.name);

    refresh.disabled = busy;
    for (const net of networks) {
      net.radioSave.disabled = busy || !net.radio.some(field => field.current);
      for (const field of net.radio) field.input.disabled = busy || !field.adjustable;
      net.save.disabled = busy || !net.original;
      net.name.disabled = busy || !net.original;
      net.key.disabled = busy || !net.original;
      net.visibility.disabled = busy || !net.original?.visibility;
    }
  }

  async function loadCurrent() {
    setBusy(true);

    let loaded = 0;
    try {
      for (const net of networks) {
        instance = net.number;
        net.original = null;
        showVisibility(net, "", "Consultando…");
        net.name.value = "";
        for (const field of net.radio) { field.current = null; field.adjustable = false; field.input.replaceChildren(); field.hint.textContent = ""; }
        net.visibility.value = "";
        status("Consultando " + net.band + "…");
        try {
          await loadWifi();
          const name = fieldFor("SSID")?.value;
          if (!name) throw new Error("SSID atual indisponível.");
          const visibility = advertisement(fieldFor("SSIDAdvertisementEnabled")?.value);
          net.original = { name, visibility };
          showVisibility(net, visibility);
          net.name.value = name;
          net.visibility.value = visibility;
          net.current.textContent = visibility ? "" : "Visibilidade indisponível neste CPE.";
          readRadio(net);
          loaded++;
        } catch (error) {
          showVisibility(net, "");
          net.current.textContent = error.message;
        }
      }
      status(loaded === networks.length ? "Configuração atual carregada." :
        "Algumas configurações ficaram indisponíveis. Veja o aviso de cada rede.",
        loaded === networks.length ? "ok" : "pending");
    } finally {
      setBusy(false);
    }
  }

  refresh.onclick = loadCurrent;
  async function saveNetwork(net) {
    if (net.save.disabled || !net.original) return;
    const name = net.name.value.trim();
    const key = net.key.value;
    const visibility = net.visibility.value;
    if (!name || new TextEncoder().encode(name).length > 32) {
      return status("O nome deve ter de 1 a 32 bytes.", "error");
    }
    if (key && !/^[ -~]{8,63}$/.test(key)) {
      return status("A senha nova deve ter de 8 a 63 caracteres ASCII.", "error");
    }

    const fields = [
      {suffix:"KeyPassphrase", value:key, label:"Senha", changed:Boolean(key)},
      {suffix:"SSID", value:name, label:"Nome", changed:name !== net.original.name},
      {suffix:"SSIDAdvertisementEnabled", value:visibility, label:"Visibilidade",
        changed:Boolean(visibility && visibility !== net.original.visibility)}
    ];
    const requested = fields.filter(field => field.changed).length;
    net.results.replaceChildren();
    setBusy(true);
    net.key.value = "";
    let confirmed = 0;
    try {
      for (const {suffix, value, label, changed} of fields) {
        if (!changed) {
          report(net, label, "Sem alteração", "unchanged");
          continue;
        }
        instance = net.number;
        status("Consultando " + net.band + "…");
        try {
          await loadWifi();
          const desired = suffix === "SSIDAdvertisementEnabled"
            ? advertisementValue(fieldFor(suffix)?.value ?? "", value) : value;
          if (await change(suffix, desired) === "ok") {
            confirmed++;
            if (suffix === "SSID") net.original.name = value;
            if (suffix === "SSIDAdvertisementEnabled") {
              net.original.visibility = value;
              showVisibility(net, value);
            }
          }
        } catch (error) {
          status(error.message, "error");
        }
        const output = root.querySelector("p[role=status]");
        if (suffix === "SSIDAdvertisementEnabled" && output.dataset.state !== "ok") {
          showVisibility(net, "", "Sem confirmação");
        }
        if (suffix === "SSID" && output.dataset.state !== "ok") net.original.name = null;
        report(net, label, output.textContent, output.dataset.state);
      }
      status(requested === 0 ? net.band + " · Nenhuma alteração solicitada."
        : net.band + " · " + confirmed + " de " + requested + " alterações confirmadas.",
        confirmed === requested ? "ok" : "pending");
    } finally {
      setBusy(false);
    }
  }

  for (const net of networks) net.save.onclick = () => saveNetwork(net);

  async function setUnified(unified) {
    if (join.disabled || split.disabled) return;
    const [base, high] = networks;
    const name = unified ? base.original.name : base.original.name + "-5G";
    if (!unified && high.original.name !== base.original.name) {
      return status("As bandas já têm nomes diferentes.", "ok");
    }
    if (new TextEncoder().encode(name).length > 32) {
      return status("O sufixo -5G ultrapassa 32 bytes. Use o campo de nome da rede de 5 GHz.", "error");
    }

    setBusy(true);
    high.results.replaceChildren();
    instance = high.number;
    try {
      status("Consultando a rede de 5 GHz…");
      await loadWifi();
      if (await change("SSID", name) === "ok") {
        high.original.name = name;
        high.name.value = name;
      }
    } catch (error) {
      status(error.message, "error");
    } finally {
      const result = root.querySelector("p[role=status]");
      if (result.dataset.state !== "ok") high.original.name = null;
      report(high, "Nome", result.textContent, result.dataset.state);
      setBusy(false);
    }
  }

  join.onclick = () => setUnified(true);
  split.onclick = () => setUnified(false);
  root.querySelector("#close").onclick = () => {
    if (!refresh.disabled) host.remove();
  };
  document.body.append(host);
  void loadCurrent();
})();








