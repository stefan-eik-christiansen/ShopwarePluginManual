import './tabs.scss';
import { createPluginManual } from '../plugin-manual/index.js';
import template from './index.html.twig';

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
    title: options.title,
    routePrefixName: options.routePrefixName,
    routes: {
        index: { component: 'sec-pluginmanual-index', path: 'index' },
        manual: manual.route,
    },
});
