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
    data() {
        return {
            draft: '',
        };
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
