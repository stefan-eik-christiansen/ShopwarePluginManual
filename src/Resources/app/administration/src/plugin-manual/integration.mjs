export function createPluginManual({ module, title, routePrefixName, parentRoute, privilege }, register, loadPage) {
    const prefix = routePrefixName || module.split('-').join('.');
    const name = prefix + '.manual';
    const component = module + '-manual';
    const parentPath = parentRoute || prefix + '.index';
    const meta = { parentPath };
    if (privilege) meta.privilege = privilege;

    register(component, () => loadPage({ title, parentPath }));

    return {
        name,
        route: { component, path: 'manual', meta },
        canRead: acl => !privilege || acl.can(privilege),
        open(router, acl) {
            if (privilege && !acl.can(privilege)) return;
            const { href } = router.resolve({ name });
            window.open(href, '_blank', 'noopener,noreferrer');
        },
    };
}
