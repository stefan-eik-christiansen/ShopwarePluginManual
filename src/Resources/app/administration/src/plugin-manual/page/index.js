import template from './template.html.twig';
import './style.scss';
import { defaultLocale, manuals } from '../generated/index.generated.js';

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
                language: '',
            };
        },
        async created() {
            const locale = this.$i18n.locale;
            this.language = Object.hasOwn(manuals, locale) ? locale : defaultLocale;
            try {
                this.html = await manuals[this.language]();
            } catch {
                this.failed = true;
            }
        },
    };
}
