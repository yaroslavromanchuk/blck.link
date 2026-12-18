(function ($) {
    'use strict';

    function isCollapsed() {
        return $('body').hasClass('nav-sm');
    }

    function persistCollapsedState() {
        var collapsed = isCollapsed();
        document.cookie = 'menuIsCollapsed=' + encodeURIComponent(collapsed) + '; path=/';
    }

    function closeSubmenu($item) {
        $item.removeClass('active current-page');
        $item.children('ul.child_menu').stop(true, true).slideUp(180);
    }

    function openSubmenu($item) {
        $item.addClass('active current-page');
        $item.children('ul.child_menu').stop(true, true).slideDown(180);
    }

    function initSidebarMenu() {
        var $sidebarMenu = $('#sidebar-menu .nav.side-menu');
        if (!$sidebarMenu.length) {
            return;
        }

        var $itemsWithChildren = $sidebarMenu.find('li').has('ul.child_menu');

        $itemsWithChildren.each(function () {
            var $item = $(this);
            var $submenu = $item.children('ul.child_menu');
            var hasActiveChild = $item.find('li.active').length > 0;

            if (hasActiveChild && !isCollapsed()) {
                $item.addClass('active current-page');
                $submenu.show();
            } else {
                $submenu.hide();
            }
        });

        $sidebarMenu.off('click.sidebarMenu').on('click.sidebarMenu', 'li > a', function (event) {
            var $link = $(this);
            var $item = $link.parent('li');
            var $submenu = $item.children('ul.child_menu');

            if (!$submenu.length) {
                return;
            }

            event.preventDefault();

            if ($item.hasClass('active')) {
                closeSubmenu($item);
                return;
            }

            var $siblings = $item.siblings('li').has('ul.child_menu');
            $siblings.each(function () {
                closeSubmenu($(this));
            });

            openSubmenu($item);
        });

        var $menuToggle = $('#menu_toggle');
        var $body = $('body');
        var mobileMenuQuery = window.matchMedia('(max-width: 991px)');

        function updateToggleState() {
            var expanded = mobileMenuQuery.matches
                ? $body.hasClass('mobile-menu-open')
                : !isCollapsed();
            var label = mobileMenuQuery.matches
                ? (expanded ? 'Закрити меню' : 'Відкрити меню')
                : (expanded ? 'Згорнути меню' : 'Розгорнути меню');

            $menuToggle.attr({
                'aria-expanded': expanded ? 'true' : 'false',
                'aria-label': label
            });
        }

        function closeMobileMenu() {
            $body.removeClass('mobile-menu-open');
            updateToggleState();
        }

        $body.removeClass('mobile-menu-open');
        updateToggleState();

        $menuToggle.off('click.sidebarToggle').on('click.sidebarToggle', function (event) {
            event.preventDefault();

            if (mobileMenuQuery.matches) {
                $body.toggleClass('mobile-menu-open');
            } else {
                var collapsed = !isCollapsed();
                $body.toggleClass('nav-sm', collapsed).toggleClass('nav-md', !collapsed);
                persistCollapsedState();

                if (collapsed) {
                    $itemsWithChildren.children('ul.child_menu').hide();
                }
            }

            updateToggleState();
        });

        $(document).off('click.sidebarDismiss').on('click.sidebarDismiss', function (event) {
            if (mobileMenuQuery.matches && $body.hasClass('mobile-menu-open') &&
                !$(event.target).closest('.left_col, #menu_toggle').length) {
                closeMobileMenu();
            }
        });

        $(document).off('keydown.sidebarDismiss').on('keydown.sidebarDismiss', function (event) {
            if (event.key === 'Escape' && $body.hasClass('mobile-menu-open')) {
                closeMobileMenu();
            }
        });

        $(window).off('resize.sidebarToggle').on('resize.sidebarToggle', function () {
            if (!mobileMenuQuery.matches) {
                closeMobileMenu();
            }
            updateToggleState();
        });
    }

    $(initSidebarMenu);
})(jQuery);

