(function ($) {
	'use strict';

	var isCompareIntent = false;

	$(document).on('click', '.compare-options-btn', function () {
		isCompareIntent = true;
	});

	// When a popup opens, mark and normalize its structure for compare layout
	$(document).on('pumAfterOpen', '.pum, .pum-overlay', function () {
		var $overlay = $(this).hasClass('pum-overlay') ? $(this) : $(this).closest('.pum-overlay');
		if (!$overlay.length) return;

		var $content = $overlay.find('.pum-content').first();
		var shouldApply = isCompareIntent;
		if (!shouldApply && $content.length) {
			var text = ($content.text() || '').toLowerCase();
			shouldApply = text.indexOf('compare options') !== -1 || text.indexOf('compare') !== -1;
		}
		if (!shouldApply) return;

		$overlay.addClass('compare-popup');
		$('body').addClass('compare-popup-open');

		// Only apply mobile layout on mobile devices
		if (window.innerWidth <= 768) {
			// Build structural wrappers to match desired layout
			var $content = $overlay.find('.pum-content').first();
			if ($content.length) {
				// Extract title from first heading if available
				var $firstHeading = $content.children('h1,h2,h3,h4').first();
				var titleText = $firstHeading.length ? $.trim($firstHeading.text()) : 'Compare Options';
				if ($firstHeading.length) {
					$firstHeading.remove();
				}

				// Check if custom elements already exist to prevent duplication
				if ($content.find('.compare-header').length === 0) {
					// Create SKU selector and content areas
					var $header = $('<div class="compare-header">' +
						'<div class="compare-header__title">' + titleText + '</div>' +
					'</div>');
					$content.prepend($header);

					var $skuSelector = $('<div class="compare-sku-selector" />');
					$content.append($skuSelector);

					var $body = $('<div class="compare-body" />');
					$content.children(':not(.compare-header):not(.compare-sku-selector)').appendTo($body);
					$content.append($body);

					// Initialize SKU selector functionality
					initSkuSelector($overlay);
				}


			}
		}
		isCompareIntent = false; // reset
	});

	// Initialize SKU selector with horizontal scroll and dynamic content
	function initSkuSelector($overlay) {
		var $skuSelector = $overlay.find('.compare-sku-selector');
		var $body = $overlay.find('.compare-body');
		
		// Clear existing SKU list to prevent duplication
		$skuSelector.empty();
		
		// Hide redundant SKU display rows that appear below the main selector
		$body.find('tr').each(function() {
			var $row = $(this);
			var rowText = $row.text().toLowerCase();
			// Hide rows that contain SKU names in a redundant format
			if (rowText.indexOf('dji air') !== -1 && rowText.indexOf('fly more') !== -1 && rowText.indexOf('combo') !== -1) {
				$row.hide();
			}
		});
		
		// Find all tables or product sections in the body
		var $tables = $body.find('table');
		var $productSections = $body.find('.product-section, .sku-section, [class*="product"], [class*="sku"]');
		
		if ($tables.length > 0) {
			// If we have tables, create SKU options from table headers
			var skuOptions = [];
			$tables.each(function() {
				var $table = $(this);
				
				// Try different ways to find headers
				var $headers = $table.find('thead th');
				if ($headers.length === 0) {
					$headers = $table.find('tr:first-child th');
				}
				if ($headers.length === 0) {
					$headers = $table.find('tr:first-child td');
				}
				
				console.log('Found headers:', $headers.length); // Debug
				
				$headers.each(function(index) {
					if (index > 0) { // Skip first column (feature names)
						var skuName = $(this).text().trim();
						console.log('SKU found:', skuName, 'at index:', index); // Debug
						if (skuName && skuName.length > 0 && skuOptions.indexOf(skuName) === -1) {
							skuOptions.push(skuName);
						}
					}
				});
			});
			
			console.log('Total SKUs found:', skuOptions); // Debug
			
			if (skuOptions.length > 0) {
				createSkuOptions($skuSelector, skuOptions, $tables);
			}
		} else if ($productSections.length > 0) {
			// If we have product sections, create SKU options from section titles
			var skuOptions = [];
			$productSections.each(function() {
				var $section = $(this);
				var sectionTitle = $section.find('h1,h2,h3,h4,h5,h6').first().text().trim();
				if (sectionTitle && skuOptions.indexOf(sectionTitle) === -1) {
					skuOptions.push(sectionTitle);
				}
			});
			
			if (skuOptions.length > 0) {
				createSkuOptions($skuSelector, skuOptions, $productSections);
			}
		}
	}

	// Create SKU option buttons
	function createSkuOptions($skuSelector, skuOptions, $contentElements) {
		var $skuList = $('<div class="compare-sku-list" />');
		
		console.log('Creating SKU options:', skuOptions); // Debug
		
		skuOptions.forEach(function(skuName, index) {
			var $skuOption = $('<div class="compare-sku-option" data-sku-index="' + index + '">' +
				'<div class="sku-name">' + skuName + '</div>' +
			'</div>');
			
			$skuList.append($skuOption);
		});
		
		$skuSelector.append($skuList);
		
		// Show first SKU by default
		if (skuOptions.length > 0) {
			showSkuContent(0, $contentElements);
			$skuList.find('.compare-sku-option').first().addClass('active');
		}
		
		// Remove existing click handlers to prevent duplication
		$skuSelector.off('click', '.compare-sku-option');
		
		// Bind click events
		$skuSelector.on('click', '.compare-sku-option', function() {
			var $this = $(this);
			var skuIndex = $this.data('sku-index');
			
			$skuSelector.find('.compare-sku-option').removeClass('active');
			$this.addClass('active');
			
			showSkuContent(skuIndex, $contentElements);
		});
	}

	// Show content for selected SKU
	function showSkuContent(skuIndex, $contentElements) {
		$contentElements.each(function() {
			var $element = $(this);
			
			if ($element.is('table')) {
				// For tables, show only the selected column
				var $rows = $element.find('tbody tr, tr:not(:first-child)');
				$rows.each(function() {
					var $row = $(this);
					var $cells = $row.find('td, th');
					
					// Hide all cells except first (feature name) and selected SKU
					$cells.each(function(cellIndex) {
						if (cellIndex === 0 || cellIndex === skuIndex + 1) {
							$(this).show();
						} else {
							$(this).hide();
						}
					});
				});
			} else {
				// For other elements, show only the selected section
				if ($element.index() === skuIndex) {
					$element.show();
				} else {
					$element.hide();
				}
			}
		});
	}

	$(document).on('pumAfterClose', function () {
		$('.pum-overlay.compare-popup').removeClass('compare-popup');
		$('body').removeClass('compare-popup-open');
	});

})(jQuery);
