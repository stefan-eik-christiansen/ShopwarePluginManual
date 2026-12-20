import template from './template.html.twig';
import './style.scss';
import { defaultLocale, fallbackLocales, manuals } from '../generated/index.generated.js';
import { direction, localeOrder, nativeName } from '../locale.mjs';

export default function createPage({ key, title, parentPath }) {
    return {
        template,
        compatConfig: Shopware.compatConfig,
        data() {
            return {
                title,
                labels: key,
                parentPath,
                failed: false,
                html: '',
                selection: '',
                requestId: 0,
                languages: Object.keys(manuals).sort().map(code => ({ code, name: nativeName(code) })),
            };
        },
        computed: {
            language() {
                return localeOrder({ manuals, defaultLocale, fallbackLocales }, this.$i18n.locale, this.selection)[0];
            },
        },
        watch: {
            language: {
                immediate: true,
                async handler(locale) {
                    const request = ++this.requestId;
                    this.failed = false;
                    this.html = '';
                    try {
                        const html = await manuals[locale]();
                        if (request === this.requestId) this.html = html;
                    } catch {
                        if (request === this.requestId) this.failed = true;
                    }
                },
            },
        },
        methods: { direction, nativeName },
    };
}
