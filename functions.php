<?php
// Exit if accessed directly
if ( !defined( 'ABSPATH' ) ) exit;

// BEGIN ENQUEUE PARENT ACTION
// AUTO GENERATED - Do not modify or remove comment markers above or below:

if ( !function_exists( 'chld_thm_cfg_locale_css' ) ):
    function chld_thm_cfg_locale_css( $uri ){
        if ( empty( $uri ) && is_rtl() && file_exists( get_template_directory() . '/rtl.css' ) )
            $uri = get_template_directory_uri() . '/rtl.css';
        return $uri;
    }
endif;
add_filter( 'locale_stylesheet_uri', 'chld_thm_cfg_locale_css' );
         
if ( !function_exists( 'child_theme_configurator_css' ) ):
    function child_theme_configurator_css() {
        wp_enqueue_style( 'chld_thm_cfg_child', trailingslashit( get_stylesheet_directory_uri() ) . 'style.css', array( 'mfn-be','mfn-animations','mfn-font-awesome','mfn-responsive','mfn-woo' ) );
    }
endif;
add_action( 'wp_enqueue_scripts', 'child_theme_configurator_css', 10 );

wp_enqueue_style('chld-style', get_stylesheet_uri() . '?v=' . filemtime(get_stylesheet_directory() . '/style.css'));
// Enqueue Compare Options JS
add_action('wp_enqueue_scripts', function(){
	wp_enqueue_script(
		'betheme-child-compare-popup',
		trailingslashit( get_stylesheet_directory_uri() ) . 'js/compare-popup.js',
		array('jquery'),
		filemtime( get_stylesheet_directory() . '/js/compare-popup.js' ),
		true
	);
});
// Shortcode for Category Products
function betheme_category_products_shortcode($atts) {
    $atts = shortcode_atts(array(
        'category' => '',
        'count'    => 4,
        'orderby'  => 'date',
    ), $atts, 'betheme_products');

    ob_start();

    // Query args
    $query_args = array(
        'post_type'      => 'product',
        'posts_per_page' => intval($atts['count']),
    );

    switch ($atts['orderby']) {
        case 'price_asc':
            $query_args['meta_key'] = '_price';
            $query_args['orderby']  = 'meta_value_num';
            $query_args['order']    = 'ASC';
            break;
        case 'price_desc':
            $query_args['meta_key'] = '_price';
            $query_args['orderby']  = 'meta_value_num';
            $query_args['order']    = 'DESC';
            break;
        case 'popularity':
            $query_args['meta_key'] = 'total_sales';
            $query_args['orderby']  = 'meta_value_num';
            $query_args['order']    = 'DESC';
            break;
        case 'rand':
            $query_args['orderby'] = 'rand';
            break;
        default:
            $query_args['orderby'] = 'date';
            $query_args['order']   = 'DESC';
    }

    if (!empty($atts['category'])) {
        $query_args['tax_query'] = array(
            array(
                'taxonomy' => 'product_cat',
                'field'    => 'slug',
                'terms'    => $atts['category'],
            )
        );
    }

    $query = new WP_Query($query_args);
    if ($query->have_posts()) {
        echo '<ul class="betheme-products">';
        while ($query->have_posts()) : $query->the_post();
            global $product;
            echo '<li class="mfn-item">';
            echo '<a href="' . get_permalink() . '">';
            echo $product->get_image('woocommerce_thumbnail');
            $terms = get_the_terms($product->get_id(), 'product_cat');
            if ($terms && !is_wp_error($terms)) {
                $secondary_cats = array();
                foreach ($terms as $term) {
                if ($term->parent != 0) { // parent != 0 表示子分类（二级分类）
                    echo '<span class="secondary-category">' . esc_html($term->name) . '</span>';
                    break; // 只显示第一个二级分类
                }
                }
            }
            echo '<h4>' . get_the_title() . '</h4>';
            echo '<span class="price">' . $product->get_price_html() . '</span>';
            echo '</a>';
            echo '</li>';
        endwhile;
        echo '</ul>';
        wp_reset_postdata();
    }

    return ob_get_clean();
}
add_shortcode('betheme_products', 'betheme_category_products_shortcode');


// 后台-产品页：添加“Compare Popup ID”字段
add_action('woocommerce_product_options_general_product_data', function () {
	woocommerce_wp_text_input([
		'id'                => '_compare_popup_id',
		'label'             => __('Compare Popup ID', 'your-textdomain'),
		'desc_tip'          => true,
		'description'       => __('填入 Popup Maker 的弹窗ID（数字）。', 'your-textdomain'),
		'type'              => 'number',
		'custom_attributes' => ['min' => '1', 'step' => '1'],
	]);
});

// 保存字段
add_action('woocommerce_process_product_meta', function ($post_id) {
	$popup_id = isset($_POST['_compare_popup_id']) ? absint($_POST['_compare_popup_id']) : 0;
	update_post_meta($post_id, '_compare_popup_id', $popup_id);
});

// 前台-产品页：输出“Compare Options”按钮并带上对应的 popmake-{id}
add_action('woocommerce_single_product_summary', function () {
	global $product;
	$popup_id = (int) get_post_meta($product->get_id(), '_compare_popup_id', true);
	if ($popup_id > 0) {
		printf(
			'<a href="javascript:void(0);" class="button compare-options-btn popmake-%d" data-product-id="%d">%s</a>',
			$popup_id,
			$product->get_id(),
			esc_html__('Compare Options', 'your-textdomain')
		);
	}
}, 35);

function my_enqueue_scripts() {
    // 引入 Swiper CSS
    wp_enqueue_style('swiper-css', 'https://cdn.jsdelivr.net/npm/swiper@6.8.4/swiper-bundle.min.css');

    // 引入 Swiper JS
    wp_enqueue_script('swiper-js', 'https://cdn.jsdelivr.net/npm/swiper@6.8.4/swiper-bundle.min.js', array(), null, true);
}
add_action('wp_enqueue_scripts', 'my_enqueue_scripts');

function my_swiper_init_script() {
    ?>
    <script>

document.addEventListener('DOMContentLoaded', function () {
	    const swiper1 = new Swiper('.swiper-1', {
        loop: true,
        slidesPerView: 5,  // 默认 PC 显示 5 个
        spaceBetween: 25,
        speed: 800,
        allowTouchMove: false, // 默认启用手势滑动
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        pagination: false,
    });
});

document.addEventListener('DOMContentLoaded', function () {
// 监听窗口大小变化
		const swiper2 = new Swiper('.swiper-2', {
		loop: true,
		slidesPerView: 1,  // 默认 PC 显示 5 个
		spaceBetween: 25,
		speed: 800,
		allowTouchMove: true, // 默认启用手势滑动
		pagination: true,
	});
});

</script>
    <?php
}
add_action('wp_footer', 'my_swiper_init_script');


