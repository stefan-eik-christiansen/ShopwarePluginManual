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
    computed: {
        canReadManual() {
            return manual.canRead(this.acl);
        },
    },
    methods: {
        openManual() {
            manual.open(this.$router, this.acl);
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
