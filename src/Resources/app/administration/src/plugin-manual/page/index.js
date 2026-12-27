import metadata from '../version.json';
import chapterTemplate from './chapters.html.twig';
import template from './template.html.twig';
import './style.scss';
import { defaultLocale, fallbackLocales, catalog, images, loaders } from '../generated/index.generated.js';
import { direction, localeOrder, nativeName, normalizeLocale } from '../locale.mjs';
import { chapterLists, navigation, outline } from '../navigation.mjs';

export default function createPage({ key }) {
    const mobile = window.matchMedia('(max-width: 760px)');
    return {
        template,
        components: {
            SpmChapterList: {
                name: 'SpmChapterList',
                template: chapterTemplate,
                compatConfig: Shopware.compatConfig,
                props: {
                    nodes: { type: Array, required: true },
                    current: { type: Number, required: true },
                    requested: { type: String, required: true },
                },
                emits: ['choose'],
            },
        },
        compatConfig: Shopware.compatConfig,
        data() {
            return {
                labels: key,
                version: metadata.version,
                failed: false,
                notice: false,
                expanded: !mobile.matches,
                narrow: mobile.matches,
                html: '',
                selection: '',
                requestId: 0,
                entry: '',
                actual: '',
                headings: [],
                current: -1,
                languages: Object.keys(catalog).sort().map(code => ({ code, name: code === 'de-DE' ? 'Deutsch ( Deutschland )' : code === 'en-GB' ? 'British English' : nativeName(code) })),
            };
        },
        computed: {
            overlayOpen() {
                return this.narrow && this.expanded && this.items.length > 0;
            },
            selectionLabel() {
                return this.languages.find(item => item.code === this.selection)?.name ?? this.$tc(this.labels + '.automatic');
            },
            requested() {
                return this.selection || normalizeLocale(this.$i18n.locale);
            },
            order() {
                return localeOrder({ manuals: catalog, defaultLocale, fallbackLocales }, this.$i18n.locale, this.selection);
            },
            language() {
                return this.order[0];
            },
            chapters() {
                return navigation(catalog, defaultLocale, this.order);
            },
            items() {
                return this.chapters.length ? this.chapters : outline(this.headings, this.entry, this.actual);
            },
            lists() {
                return chapterLists(this.items);
            },
            destination() {
                const { chapter, document, section } = this.$route.query;
                return JSON.stringify([this.order, chapter, document, section]);
            },
        },
        watch: {
            destination: {
                immediate: true,
                handler() {
                    this.load();
                },
            },
        },
        mounted() {
            mobile.addEventListener('change', this.updateWidth);
        },
        beforeUnmount() {
            mobile.removeEventListener('change', this.updateWidth);
            this.requestId++;
            this.imageObserver?.disconnect();
        },
        methods: {
            updateWidth({ matches }) {
                // Keep the focused reading position visible when the layout narrows.
                if (matches && this.$refs.pane.contains(document.activeElement)) this.expanded = false;
                this.narrow = matches;
            },
            watchImages(article, request) {
                const nodes = article.querySelectorAll('img[data-spm-image]');
                if (!nodes.length) return;
                const load = async node => {
                    try {
                        const { default: url } = await images[node.dataset.spmImage]();
                        if (this.requestId === request) node.src = url;
                    } catch {
                        // Retain the native alt text when a chunk is unavailable.
                        node.removeAttribute('src');
                    }
                };
                if (!window.IntersectionObserver) {
                    nodes.forEach(load);
                    return;
                }
                this.imageObserver = new IntersectionObserver((entries, observer) => {
                    for (const entry of entries) {
                        if (!entry.isIntersecting) continue;
                        observer.unobserve(entry.target);
                        load(entry.target);
                    }
                }, { root: this.$refs.pane, rootMargin: '240px' });
                nodes.forEach(node => this.imageObserver.observe(node));
            },
            direction,
            nativeName,
            async load() {
                this.imageObserver?.disconnect();
                const request = ++this.requestId;
                const { chapter, document, section } = this.$route.query;
                const row = this.chapters.find(item => item.id === chapter);
                const locale = row?.locale || this.language;
                this.notice = Boolean(chapter && !row);
                this.failed = false;
                this.html = '';
                this.current = -1;
                this.actual = locale;
                try {
                    const { documents } = await loaders[locale]();
                    if (request !== this.requestId) return;
                    const entry = row?.entry || (!chapter && typeof document === 'string' && document);
                    this.entry = entry && Object.hasOwn(documents, entry) ? entry : catalog[locale].entry;
                    if (entry && entry !== this.entry) this.notice = true;
                    const content = documents[this.entry];
                    this.headings = content.headings;
                    this.html = content.html.replace(/(<(?:h[1-6] id|a href)="[#]?)spm-/g, '$1' + key + '-heading-');
                    const anchor = row?.anchor || (!chapter && !this.notice && section) || '';
                    await this.$nextTick();
                    if (request !== this.requestId) return;
                    const article = this.$refs.article;
                    this.watchImages(article, request);
                    const heading = Array.from(article.querySelectorAll('[id]')).find(el => el.id === key + '-heading-' + anchor);
                    if (anchor && !heading) this.notice = true;
                    const pane = this.$refs.pane;
                    pane.scrollTop = heading ? heading.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop : 0;
                    this.current = this.items.findIndex(item => item.entry === this.entry && item.locale === locale &&
                        (item.anchor || '') === anchor);
                    if (!this.overlayOpen && article.getClientRects().length && (chapter || section || document)) (heading || article).focus({ preventScroll: true });
                } catch {
                    if (request === this.requestId) this.failed = true;
                }
            },
            async toggleContents() {
                const pane = this.$refs.pane;
                const origin = pane.getBoundingClientRect().top;
                const nodes = this.$refs.article?.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,pre,table') || [];
                const first = Array.from(nodes).find(node => node.getBoundingClientRect().bottom > origin);
                const offset = first?.getBoundingClientRect().top;
                this.expanded = !this.expanded;
                this.$refs.toggle.focus({ preventScroll: true });
                await this.$nextTick();
                if (first?.isConnected) pane.scrollTop += first.getBoundingClientRect().top - offset;
            },
            go(item) {
                if (this.narrow) this.expanded = false;
                const query = { ...this.$route.query };
                for (const key of ['chapter', 'document', 'section']) delete query[key];
                if (item.id) query.chapter = item.id;
                else {
                    query.document = item.entry;
                    if (item.anchor) query.section = item.anchor;
                }
                const target = { name: this.$route.name, params: this.$route.params, query };
                if (this.$router.resolve(target).fullPath === this.$route.fullPath) {
                    this.load();
                } else {
                    this.$router.push(target);
                }
            },
            follow(event) {
                const link = event.target.closest('a[data-spm-entry]');
                if (!link) return;
                event.preventDefault();
                const { spmEntry: entry, spmAnchor: anchor } = link.dataset;
                const match = this.chapters.find(item => item.entry === entry && (item.anchor || '') === anchor);
                this.go(match || { entry, anchor });
            },
            track() {
                if (!this.$refs.article) return;
                const top = this.$refs.pane.getBoundingClientRect().top + 8;
                let active = -1;
                let nearest = -Infinity;
                const elements = new Map(Array.from(this.$refs.article.querySelectorAll('[id]'), el => [el.id, el]));
                this.items.forEach((item, index) => {
                    if (item.entry !== this.entry || item.locale !== this.actual) return;
                    const el = item.anchor ? elements.get(key + '-heading-' + item.anchor) : this.$refs.article;
                    const y = el?.getBoundingClientRect().top;
                    if (y <= top && y >= nearest) {
                        active = index;
                        nearest = y;
                    }
                });
                if (this.current >= 0 && this.items[this.current]?.anchor &&
                    this.$refs.pane.scrollTop + this.$refs.pane.clientHeight >= this.$refs.pane.scrollHeight - 1) return;
                this.current = active;
            },
        },
    };
}
