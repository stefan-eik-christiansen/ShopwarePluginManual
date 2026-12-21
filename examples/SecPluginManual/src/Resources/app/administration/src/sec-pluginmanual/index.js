import './tabs.scss';
import './test.scss';
import { createPluginManual } from '../plugin-manual/index.js';
import template from './index.html.twig';

import de from './de-DE.json';
import en from './en-GB.json';

Shopware.Locale.extend('de-DE', de);
Shopware.Locale.extend('en-GB', en);

const options = {
    module: 'sec-pluginmanual',
    routePrefixName: 'sec.plugin',
    title: 'SecPluginManual',
};
const manual = createPluginManual(options);

Shopware.Component.register('sec-pluginmanual-index', {
    template,
    compatConfig: Shopware.compatConfig,
    inject: ['acl'],
    data() {
        return {
            draft: '',
            activeTab: 'settings',
            manualLoaded: false,
        };
    },
    computed: {
        canReadManual() {
            return manual.canRead(this.acl);
        },
        tabs() {
            const items = [{ name: 'settings', label: this.$tc('sec-pluginmanual-manual.settings') }];
            if (this.canReadManual) {
                items.push({ name: 'manual', label: this.$tc('sec-pluginmanual-manual.action') });
            }
            return items;
        },
    },
    created() {
        this.selectTab(manual.initialTab(this.$route, this.acl));
    },
    mounted() {
        const { title, workspace } = this.$refs;
        const align = () => {
            const offset = title.getBoundingClientRect().left - workspace.getBoundingClientRect().left;
            workspace.style.setProperty('--spm-start', Math.max(0, offset) + 'px');
        };
        align();
        this.spmObserver = new ResizeObserver(align);
        this.spmObserver.observe(workspace);
        this.spmObserver.observe(title);
        this.spmObserver.observe(title.parentElement.parentElement);
    },
    beforeUnmount() {
        this.spmObserver?.disconnect();
    },
    methods: {
        selectTab(name) {
            if (name === 'manual' && this.canReadManual) {
                this.manualLoaded = true;
                this.activeTab = 'manual';
            } else {
                this.activeTab = 'settings';
            }
        },
    },
});

Shopware.Module.register(options.module, {
    type: 'plugin',
    name: options.title,
    title: 'sec-pluginmanual-test.title',
    settingsItem: [{
        group: 'plugins',
        icon: 'regular-file',
        name: 'SecPluginManual',
        label: 'sec-pluginmanual-test.title',
        to: 'sec.plugin.index',
    }],
    routePrefixName: options.routePrefixName,
    routes: {
        index: { component: 'sec-pluginmanual-index', path: 'index' },
        manual: manual.route,
    },
});
