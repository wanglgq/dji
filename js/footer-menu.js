
(function($) {
    $(document).ready(function() {
        
        //仅允许在移动端运行
        if (!/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
            return;
        }

        const footerMenuWraps = $('.mfn-footer .mcb-wrap-inner:has(.column_heading, .column_footer_menu)');


        footerMenuWraps.each(function() {
            const $wrap = $(this);
            const $heading = $wrap.find('.column_heading');
            const $menu = $wrap.find('.column_footer_menu');


            if ($heading.length && $menu.length) {

                $heading.each(function() {
                    const $thisHeading = $(this);

                    if (!$thisHeading.find('.arrow').length) {

                        const $arrow = $('<span class="arrow up"></span>');
                        $thisHeading.append($arrow);
                    }
                });


                $menu.hide();

                
                $heading.on('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();

                    const $thisHeading = $(this);
                    const $parentWrap = $thisHeading.closest('.mcb-wrap-inner');
                    const $siblingMenu = $thisHeading.siblings('.column_footer_menu');
                    const $arrow = $thisHeading.find('.arrow');

                   
                    $siblingMenu.toggle();

                   
                    if ($arrow.length) {
                        $arrow.toggleClass('up down');
                    }
                });
            }
        });

        
        $(document).on('click', function(e) {
            if (!$(e.target).closest('.column_heading, .column_footer_menu').length) {
                $('.column_footer_menu').hide();
                $('.column_heading .arrow').removeClass('down').addClass('up');
            }
        });
    });
})(jQuery);