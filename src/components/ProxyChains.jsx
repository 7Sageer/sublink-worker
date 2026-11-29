/** @jsxRuntime automatic */
/** @jsxImportSource hono/jsx */

import { ValidatedTextarea } from './ValidatedTextarea.jsx';

export const ProxyChains = (props) => {
  const { t } = props;

  return (
    <div x-data="proxyChainsData()" class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div
        x-on:click="toggleAccordion('proxyChains')"
        class="flex items-center justify-between cursor-pointer select-none"
      >
        <div class="flex items-center gap-3">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <i class="fas fa-link text-gray-400"></i>
            {t('proxyChainsSection')}
          </h3>
          <span
            x-show="getValidCount() > 0"
            x-text="getValidCount()"
            class="px-2 py-0.5 text-xs font-semibold rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400"
          ></span>
        </div>
        <div
          class="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 transition-transform duration-300"
          x-bind:class="{'rotate-180': accordionSections.proxyChains}"
        >
          <i class="fas fa-chevron-down"></i>
        </div>
      </div>

      <div x-show="accordionSections.proxyChains" class="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
          <p class="text-sm text-gray-500 dark:text-gray-400">{t('proxyChainsTooltip')}</p>

          <div class="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 shrink-0">
            <button
              type="button"
              x-on:click="switchMode('form')"
              x-bind:class="{'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm': mode === 'form', 'text-gray-500 dark:text-gray-400': mode !== 'form'}"
              class="px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2"
            >
              <i class="fas fa-list"></i>
              {t('customRulesForm')}
            </button>
            <button
              type="button"
              x-on:click="switchMode('json')"
              x-bind:class="{'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm': mode === 'json', 'text-gray-500 dark:text-gray-400': mode !== 'json'}"
              class="px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2"
            >
              <i class="fas fa-code"></i>
              {t('customRulesJSON')}
            </button>
          </div>
        </div>

        {/* Detected Nodes Status Bar */}
        <div class="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <template x-if="availableNodes.length > 0">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800">
                <i class="fas fa-server text-[11px]"></i>
                <span>{t('chainNodesDetected')}:</span>
                <span class="font-semibold" x-text="availableNodes.length"></span>
              </span>
            </template>
            <template x-if="availableNodes.length === 0">
              <span class="text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <i class="fas fa-info-circle text-gray-400"></i>
                <span>{t('chainNoNodesHint')}</span>
              </span>
            </template>
            <span x-show="nodesError" x-text="nodesError" class="text-red-500 dark:text-red-400"></span>
          </div>

          <button
            type="button"
            x-on:click="refreshNodes()"
            x-bind:disabled="loadingNodes"
            class="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 disabled:opacity-50 transition-colors"
          >
            <i class="fas fa-sync-alt" x-bind:class="{'fa-spin': loadingNodes}"></i>
            <span x-show="!loadingNodes">{t('chainRefreshNodes')}</span>
            <span x-show="loadingNodes">{t('chainRefreshingNodes')}</span>
          </button>
        </div>

        {/* Form Mode */}
        <div x-show="mode === 'form'">
          <template x-if="chains.length === 0">
            <div class="text-center py-10 bg-gray-50 dark:bg-gray-700/30 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
              <div class="w-14 h-14 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
                <i class="fas fa-project-diagram text-xl"></i>
              </div>
              <p class="text-sm text-gray-500 dark:text-gray-400 mb-4 px-4">{t('noProxyChains')}</p>
              <button
                type="button"
                x-on:click="addChain()"
                class="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors duration-200 font-medium"
              >
                {t('addProxyChain')}
              </button>
            </div>
          </template>

          <div class="space-y-4">
            <template x-for="(chain, index) in chains" x-bind:key="index">
              <div class="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div class="flex justify-between items-center mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                  <h4 class="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <span class="w-6 h-6 rounded bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center text-xs" x-text="index + 1"></span>
                    {t('proxyChainItem')}
                  </h4>
                  <button
                    type="button"
                    x-on:click="removeChain(index)"
                    class="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <i class="fas fa-trash-alt"></i>
                  </button>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('chainLandingNode')}
                    </label>
                    <template x-if="availableNodes.length > 0">
                      <select
                        x-model="chain.landing"
                        x-on:change="onLandingChange(chain)"
                        class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">{t('chainSelectLanding')}</option>
                        <template x-if="chain.landing && !availableNodes.includes(chain.landing)">
                          <option x-bind:value="chain.landing" x-text="chain.landing"></option>
                        </template>
                        <template x-for="node in availableNodes" x-bind:key="node">
                          <option x-bind:value="node" x-bind:selected="chain.landing === node" x-text="node"></option>
                        </template>
                      </select>
                    </template>
                    <template x-if="availableNodes.length === 0">
                      <input
                        type="text"
                        x-model="chain.landing"
                        x-on:change="onLandingChange(chain)"
                        class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder={t('chainLandingPlaceholder')}
                      />
                    </template>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('chainName')}
                    </label>
                    <input
                      type="text"
                      x-model="chain.name"
                      class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder={t('chainNamePlaceholder')}
                    />
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('chainMode')}
                    </label>
                    <select
                      x-model="chain.mode"
                      x-on:change="onModeChange(chain)"
                      class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="group">{t('chainModeGroup')}</option>
                      <option value="node">{t('chainModeNode')}</option>
                    </select>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('chainDialerName')}
                    </label>
                    <template x-if="chain.mode === 'node' && availableNodes.length > 0">
                      <select
                        x-model="chain.dialer"
                        class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">{t('chainSelectRelayNode')}</option>
                        <template x-if="chain.dialer && !getRelayCandidates(chain).includes(chain.dialer)">
                          <option x-bind:value="chain.dialer" x-text="chain.dialer"></option>
                        </template>
                        <template x-for="node in getRelayCandidates(chain)" x-bind:key="node">
                          <option x-bind:value="node" x-bind:selected="chain.dialer === node" x-text="node"></option>
                        </template>
                      </select>
                    </template>
                    <template x-if="chain.mode !== 'node' || availableNodes.length === 0">
                      <input
                        type="text"
                        x-model="chain.dialer"
                        class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        x-bind:placeholder={`chain.mode === 'group' ? ${JSON.stringify(t('chainDialerPlaceholderGroup'))} : ${JSON.stringify(t('chainDialerPlaceholderNode'))}`}
                      />
                    </template>
                  </div>

                  <div class="col-span-1 md:col-span-2" x-show="chain.mode === 'group'">
                    <div class="flex items-center justify-between mb-1.5 gap-2">
                      <label class="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        {t('chainRelays')}
                        <i class="fas fa-info-circle text-gray-400 hover:text-primary-500 cursor-help" title={t('chainRelaysHint')}></i>
                      </label>
                      <div class="flex items-center gap-2 text-xs" x-show="availableNodes.length > 0">
                        <button
                          type="button"
                          x-on:click="selectAllRelays(chain)"
                          class="px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                        >
                          {t('chainSelectAllRelays')}
                        </button>
                        <button
                          type="button"
                          x-on:click="clearRelays(chain)"
                          class="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        >
                          {t('chainClearRelays')}
                        </button>
                      </div>
                    </div>

                    <div x-show="availableNodes.length > 0" class="mb-2.5">
                      <div class="flex flex-wrap gap-2">
                        <template x-for="node in getRelayCandidates(chain)" x-bind:key="node">
                          <button
                            type="button"
                            x-on:click="toggleRelay(chain, node)"
                            x-bind:class="getRelayIndex(chain, node) > 0 ? 'bg-primary-600 text-white border-primary-600 shadow-sm' : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-400'"
                            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 cursor-pointer"
                          >
                            <span
                              x-show="getRelayIndex(chain, node) > 0"
                              x-text="getRelayIndex(chain, node)"
                              class="w-4 h-4 rounded-full bg-white/20 text-white text-[10px] font-bold flex items-center justify-center"
                            ></span>
                            <span x-text="node"></span>
                          </button>
                        </template>
                      </div>
                      <p class="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{t('chainRelaysOrderHint')}</p>
                    </div>

                    <input
                      type="text"
                      x-model="chain.relaysText"
                      class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder={t('chainRelaysPlaceholder')}
                    />
                  </div>

                  <div class="col-span-1 md:col-span-2 flex flex-wrap gap-6 pt-1">
                    <label class="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
                      <input type="checkbox" x-model="chain.keepOriginal" class="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500" />
                      <span>{t('chainKeepOriginal')}</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
                      <input type="checkbox" x-model="chain.excludeFromAuto" class="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500" />
                      <span>{t('chainExcludeFromAuto')}</span>
                    </label>
                  </div>
                </div>
              </div>
            </template>
          </div>

          <div class="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              x-on:click="addChain()"
              class="px-4 py-2 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors duration-200 font-medium flex items-center gap-2"
            >
              <i class="fas fa-plus"></i>
              {t('addProxyChain')}
            </button>
            <button
              type="button"
              x-on:click="clearAll()"
              x-show="chains.length > 0"
              class="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors duration-200 font-medium flex items-center gap-2"
            >
              <i class="fas fa-trash"></i>
              {t('clearAll')}
            </button>
          </div>
        </div>

        {/* JSON Mode */}
        <div x-show="mode === 'json'">
          <ValidatedTextarea
            id="proxyChainsJson"
            name="proxyChainsJson"
            model="jsonContent"
            placeholder='[{"landing": "landing-us", "name": "landing-us-链式", "mode": "group", "dialer": "🔀 前置中转", "relays": ["relay-1", "relay-2", "DIRECT"], "keepOriginal": false, "excludeFromAuto": true}]'
            variant="mono"
            textareaClass="min-h-[14rem]"
            containerClass="group"
            labelWrapperClass="flex items-center justify-end mb-2"
            labelActionsWrapperClass="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            inlineActionsWrapperClass="absolute bottom-4 right-4 flex gap-2"
            preserveLabelSpace={false}
            pasteLabel={t('paste')}
            clearLabel={t('clear')}
            validation={{
              button: {
                key: 'validate-chains-json',
                label: t('validateJSON'),
                attrs: { 'x-on:click': 'validateJson()' }
              },
              error: {
                show: 'jsonError',
                textExpr: 'jsonError'
              },
              success: {
                show: 'jsonValid',
                text: t('allJSONValid')
              }
            }}
          />
        </div>
      </div>

      {/* Hidden input storing normalized JSON for form submission */}
      <input type="hidden" name="proxyChains" x-bind:value="getSerializedJson()" />

      <script dangerouslySetInnerHTML={{
        __html: `
        function proxyChainsData() {
          const decodeUtf8Base64 = (b64) => {
            const normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
            const bin = atob(normalized);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) {
              bytes[i] = bin.charCodeAt(i);
            }
            if (typeof TextDecoder !== 'undefined') {
              return new TextDecoder().decode(bytes);
            }
            return decodeURIComponent(escape(bin));
          };

          const extractLocalNodes = (rawText) => {
            const text = typeof rawText === 'string' ? rawText.trim() : '';
            if (!text) return { nodes: [], hasRemoteUrls: false };

            const seen = new Set();
            const nodes = [];
            let hasRemoteUrls = false;
            const addNode = (name) => {
              const trimmed = String(name || '').trim();
              if (trimmed && !seen.has(trimmed)) {
                seen.add(trimmed);
                nodes.push(trimmed);
              }
            };

            // 1. Try Sing-Box JSON
            if (text.startsWith('{')) {
              try {
                const parsed = JSON.parse(text);
                if (Array.isArray(parsed?.outbounds)) {
                  const metaTypes = new Set(['selector', 'urltest', 'direct', 'block', 'dns']);
                  for (const ob of parsed.outbounds) {
                    if (ob?.tag && !metaTypes.has(ob.type)) {
                      addNode(ob.tag);
                    }
                  }
                  if (nodes.length > 0) return { nodes, hasRemoteUrls };
                }
              } catch (_) {}
            }

            // 2. Try Clash YAML
            if (/^\\s*proxies\\s*:/m.test(text) || /^\\s*proxy-providers\\s*:/m.test(text)) {
              if (/^\\s*proxy-providers\\s*:/m.test(text)) {
                hasRemoteUrls = true;
              }
              let parsedYaml = false;
              if (typeof window !== 'undefined' && window.jsyaml && typeof window.jsyaml.load === 'function') {
                try {
                  const doc = window.jsyaml.load(text);
                  if (Array.isArray(doc?.proxies)) {
                    for (const p of doc.proxies) {
                      if (p?.name) addNode(p.name);
                    }
                    parsedYaml = true;
                  }
                } catch (_) {}
              }
              if (!parsedYaml) {
                const lines = text.split(/[\\r\\n]+/);
                for (const line of lines) {
                  const m = line.match(/^\\s*-\\s*name:\\s*(.+?)\\s*$/);
                  if (m) {
                    const unquoted = m[1].replace(/^(['"])(.*)\\1$/, '$2');
                    addNode(unquoted);
                  }
                }
              }
              if (nodes.length > 0 || hasRemoteUrls) {
                return { nodes, hasRemoteUrls };
              }
            }

            // 3. Line-by-line share URIs or remote URLs
            const lines = text.split(/[\\r\\n]+/);
            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (!line) continue;

              if (/^https?:\\/\\//i.test(line)) {
                try {
                  const u = new URL(line);
                  const isSublinkUrl = /^\\/[bcxs]\\/[a-zA-Z0-9_-]+$/.test(u.pathname) ||
                    /^\\/(singbox|clash|xray|surge)$/.test(u.pathname);
                  if (!isSublinkUrl) {
                    hasRemoteUrls = true;
                  }
                } catch (_) {
                  hasRemoteUrls = true;
                }
                continue;
              }

              if (line.startsWith('vmess://')) {
                try {
                  const jsonStr = decodeUtf8Base64(line.slice(8).trim());
                  const payload = JSON.parse(jsonStr);
                  if (payload?.ps) {
                    addNode(payload.ps);
                    continue;
                  }
                } catch (_) {}
              }

              if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//.test(line)) {
                const hashIdx = line.lastIndexOf('#');
                if (hashIdx !== -1 && hashIdx < line.length - 1) {
                  const rawFrag = line.slice(hashIdx + 1).trim();
                  try {
                    addNode(decodeURIComponent(rawFrag));
                  } catch (_) {
                    addNode(rawFrag);
                  }
                }
              }
            }

            return { nodes, hasRemoteUrls };
          };

          const toUiItem = (raw) => {
            const relays = Array.isArray(raw?.relays)
              ? raw.relays.map(s => String(s || '').trim()).filter(Boolean)
              : (typeof raw?.relays === 'string'
                ? raw.relays.split(/[,;\\r\\n]+/).map(s => s.trim()).filter(Boolean)
                : []);
            return {
              landing: String(raw?.landing || ''),
              name: String(raw?.name || ''),
              mode: (raw?.mode === 'node' || raw?.mode === 'group') ? raw.mode : (relays.length > 0 ? 'group' : 'node'),
              dialer: String(raw?.dialer || ''),
              relaysText: relays.join(', '),
              keepOriginal: raw?.keepOriginal === true,
              excludeFromAuto: raw?.excludeFromAuto !== false
            };
          };

          const serializeChains = (items) => {
            if (!Array.isArray(items)) return [];
            return items
              .map(item => {
                const landing = String(item?.landing || '').trim();
                const dialer = String(item?.dialer || '').trim();
                if (!landing || !dialer) return null;
                const mode = (item?.mode === 'node' || item?.mode === 'group') ? item.mode : 'group';
                const name = String(item?.name || '').trim();
                const relays = String(item?.relaysText || '')
                  .split(/[,;\\r\\n]+/)
                  .map(s => s.trim())
                  .filter(Boolean);
                const out = {
                  landing,
                  mode,
                  dialer,
                  keepOriginal: item?.keepOriginal === true,
                  excludeFromAuto: item?.excludeFromAuto !== false
                };
                if (name) out.name = name;
                if (mode === 'group' && relays.length > 0) out.relays = relays;
                return out;
              })
              .filter(Boolean);
          };

          return {
            mode: 'form',
            chains: [],
            jsonContent: '[]',
            jsonError: null,
            jsonValid: false,
            availableNodes: [],
            hasRemoteUrls: false,
            loadingNodes: false,
            nodesError: '',
            currentInput: '',
            remoteLoadedFor: '',

            getSerializedChains() {
              return serializeChains(this.chains);
            },

            getSerializedJson() {
              return JSON.stringify(this.getSerializedChains());
            },

            getValidCount() {
              return this.getSerializedChains().length;
            },

            switchMode(nextMode) {
              if (nextMode === 'json') {
                this.jsonContent = JSON.stringify(this.getSerializedChains(), null, 2);
              }
              this.mode = nextMode;
            },

            init() {
              this.$watch('jsonContent', (value) => {
                if (this.mode === 'json') {
                  try {
                    const parsed = JSON.parse(value);
                    if (Array.isArray(parsed)) {
                      this.chains = parsed.map(toUiItem);
                      this.jsonError = null;
                      this.jsonValid = true;
                      setTimeout(() => this.jsonValid = false, 3000);
                    } else {
                      this.jsonError = ${JSON.stringify(t('mustBeArray'))};
                    }
                  } catch (e) {
                    this.jsonError = e.message;
                  }
                }
              });

              this.$watch('accordionSections.proxyChains', (open) => {
                if (open && this.hasRemoteUrls && this.remoteLoadedFor !== this.currentInput) {
                  this.refreshNodes();
                }
              });

              const inputEl = document.getElementById('input');
              if (inputEl && inputEl.value) {
                this.updateNodesFromInput(inputEl.value);
              }

              window.addEventListener('input-nodes-changed', (event) => {
                this.updateNodesFromInput(event.detail?.input || '');
              });

              window.addEventListener('restore-proxy-chains', (event) => {
                if (event.detail && Array.isArray(event.detail.chains)) {
                  this.chains = event.detail.chains.map(toUiItem);
                  this.jsonContent = JSON.stringify(this.getSerializedChains(), null, 2);
                }
              });
            },

            updateNodesFromInput(rawText) {
              const text = String(rawText || '');
              if (text !== this.currentInput) {
                this.remoteLoadedFor = '';
              }
              this.currentInput = text;
              this.nodesError = '';
              const result = extractLocalNodes(text);
              this.availableNodes = result.nodes;
              this.hasRemoteUrls = result.hasRemoteUrls;
            },

            async refreshNodes() {
              const inputEl = document.getElementById('input');
              const text = this.currentInput || (inputEl ? inputEl.value : '') || '';
              this.updateNodesFromInput(text);
              if (!text.trim()) {
                return;
              }
              const uaEl = document.querySelector('input[x-model="customUA"]');
              const ua = uaEl ? uaEl.value : '';
              this.loadingNodes = true;
              this.nodesError = '';
              try {
                const res = await fetch('/parse-nodes', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ config: text, ua })
                });
                if (!res.ok) {
                  throw new Error('HTTP ' + res.status);
                }
                const data = await res.json();
                if (Array.isArray(data.nodes)) {
                  if (data.nodes.length > 0 || this.availableNodes.length === 0) {
                    this.availableNodes = data.nodes;
                  }
                  this.remoteLoadedFor = text;
                }
              } catch (e) {
                this.nodesError = e?.message || 'Failed to parse nodes';
              } finally {
                this.loadingNodes = false;
              }
            },

            parseRelaysList(text) {
              return String(text || '')
                .split(/[,;\\r\\n]+/)
                .map(s => s.trim())
                .filter(Boolean);
            },

            getRelayCandidates(chain) {
              const landing = String(chain?.landing || '').trim();
              return [...this.availableNodes.filter(n => n !== landing), 'DIRECT'];
            },

            getRelayIndex(chain, node) {
              const list = this.parseRelaysList(chain?.relaysText);
              const idx = list.indexOf(node);
              return idx === -1 ? 0 : idx + 1;
            },

            toggleRelay(chain, node) {
              const list = this.parseRelaysList(chain.relaysText);
              const idx = list.indexOf(node);
              if (idx === -1) {
                list.push(node);
              } else {
                list.splice(idx, 1);
              }
              chain.relaysText = list.join(', ');
            },

            selectAllRelays(chain) {
              chain.relaysText = this.getRelayCandidates(chain).join(', ');
            },

            clearRelays(chain) {
              chain.relaysText = '';
            },

            onLandingChange(chain) {
              const landing = String(chain?.landing || '').trim();
              const filtered = this.parseRelaysList(chain.relaysText).filter(n => n !== landing);
              chain.relaysText = filtered.join(', ');
              if (chain.mode === 'node' && chain.dialer === landing) {
                chain.dialer = '';
              }
              if (chain.mode === 'group' && !String(chain.dialer || '').trim() && landing) {
                chain.dialer = '🔀 ' + landing + '-中转';
              }
            },

            onModeChange(chain) {
              if (chain.mode === 'node') {
                if (chain.dialer && !this.getRelayCandidates(chain).includes(chain.dialer)) {
                  chain.dialer = '';
                }
              } else if (chain.mode === 'group') {
                if (chain.dialer && this.availableNodes.includes(chain.dialer) && !String(chain.relaysText || '').trim()) {
                  chain.relaysText = chain.dialer;
                  chain.dialer = chain.landing ? ('🔀 ' + chain.landing + '-中转') : '';
                }
              }
            },

            addChain() {
              if (this.hasRemoteUrls && this.remoteLoadedFor !== this.currentInput) {
                this.refreshNodes();
              }
              this.chains.push({
                landing: '',
                name: '',
                mode: 'group',
                dialer: '',
                relaysText: '',
                keepOriginal: false,
                excludeFromAuto: true
              });
            },

            removeChain(index) {
              this.chains.splice(index, 1);
            },

            clearAll() {
              if (!confirm(${JSON.stringify(t('confirmClearAllChains'))})) {
                return;
              }
              this.chains = [];
              this.jsonContent = '[]';
            },

            validateJson() {
              try {
                const parsed = JSON.parse(this.jsonContent);
                if (Array.isArray(parsed)) {
                  this.chains = parsed.map(toUiItem);
                  this.jsonError = null;
                  this.jsonValid = true;
                  setTimeout(() => this.jsonValid = false, 3000);
                } else {
                  this.jsonError = ${JSON.stringify(t('mustBeArray'))};
                }
              } catch (e) {
                this.jsonError = e.message;
              }
            }
          };
        }
      `}} />
    </div>
  );
};
