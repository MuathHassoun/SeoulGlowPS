BEGIN;

INSERT INTO platform_settings (setting_id, settings)
VALUES (1, '{}'::jsonb)
ON CONFLICT (setting_id) DO NOTHING;

UPDATE platform_settings
SET settings = settings || jsonb_build_object(
  'aboutTitle', 'About SeoulGlow',
  'aboutSections', jsonb_build_array(
    jsonb_build_object(
      'id', 'our-point-of-view',
      'title', 'Skincare with intention',
      'body', 'SeoulGlow is a place to discover skincare for the routines people build every day. Inspired by Seoul’s thoughtful beauty culture, we bring products and useful information together in one calm, easy-to-shop experience.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Explore products at your own pace', 'Compare details before choosing', 'Keep your favorites and orders close to hand')
    ),
    jsonb_build_object(
      'id', 'a-considered-edit',
      'title', 'A considered edit',
      'body', 'Good choices start with clear details. Product pages are designed to help you review descriptions, available options, prices, and customer feedback before adding an item to your routine.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Product information in one place', 'Visible pricing and availability', 'Customer reviews to help inform your choice')
    ),
    jsonb_build_object(
      'id', 'here-to-help',
      'title', 'Here for your SeoulGlow experience',
      'body', 'From the first browse to an order question, our support team is here to help. Sign in to send a request and follow its progress from your account.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Get help through the support page', 'Follow your request from your account', 'Share feedback to help us improve')
    )
  ),
  'policiesTitle', 'Store policies',
  'policySections', jsonb_build_array(
    jsonb_build_object(
      'id', 'orders-and-pricing',
      'title', 'Orders and pricing',
      'body', 'Review your items, delivery details, and order total before placing an order. Prices and currency are shown during checkout. An order request is subject to product availability and the confirmation shown by the store.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Check item options and quantities before checkout', 'Keep your order confirmation for reference', 'Contact support if an order detail looks incorrect')
    ),
    jsonb_build_object(
      'id', 'delivery',
      'title', 'Delivery',
      'body', 'Delivery options, any applicable charges, and available timing information are presented during checkout. Please provide a complete delivery address. Where order tracking is available, updates can be found in your account.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Double-check your address before submitting', 'Review your order history for available updates', 'Contact support if a delivery is delayed or details need correction')
    ),
    jsonb_build_object(
      'id', 'returns-and-refunds',
      'title', 'Returns and refunds',
      'body', 'If you need to ask about a return, replacement, or refund, contact support with your order number and a description of the issue before sending an item back. The team will explain the applicable next steps. Requests are handled in accordance with applicable consumer protection requirements.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Include your order number', 'Describe the item and the reason for your request', 'Wait for instructions before returning an item')
    ),
    jsonb_build_object(
      'id', 'product-information-and-use',
      'title', 'Product information and use',
      'body', 'Product descriptions are provided to help you make an informed choice. Always read the product packaging and ingredient information, and follow the directions supplied by the manufacturer. Individual results and sensitivities can differ; product information is not medical advice.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Check ingredients if you have a known sensitivity', 'Follow the product label directions', 'Stop use and seek appropriate professional advice if you experience a concerning reaction')
    ),
    jsonb_build_object(
      'id', 'privacy-and-account',
      'title', 'Privacy and account information',
      'body', 'Account details help us provide shopping, order, and support features. Keep your sign-in information private and make sure your account contact details are current. For a question about your account information, contact the support team.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Use your account to review orders and support requests', 'Do not send passwords or full payment credentials in a support message', 'Contact support if you need help with your account')
    ),
    jsonb_build_object(
      'id', 'getting-support',
      'title', 'Questions and support',
      'body', 'For help with an order, product information, or your account, submit a support request while signed in. Include the relevant order number and enough detail for the team to understand the issue.',
      'imageUrl', '',
      'imageAlt', '',
      'bullets', jsonb_build_array('Open the Support page', 'Send one request for each separate issue', 'Follow replies from your account')
    )
  ),
  'footerTagline', 'Thoughtful skincare, inspired by Seoul.',
  'brandLogoUrl', '/SeoulGlow_icon.svg',
  'footerColumns', jsonb_build_array(
    jsonb_build_object(
      'id', 'shop',
      'title', 'Shop',
      'links', jsonb_build_array(
        jsonb_build_object('label', 'All products', 'href', '/products'),
        jsonb_build_object('label', 'Categories', 'href', '/categories'),
        jsonb_build_object('label', 'Wishlist', 'href', '/wishlist')
      )
    ),
    jsonb_build_object(
      'id', 'customer-care',
      'title', 'Customer care',
      'links', jsonb_build_array(
        jsonb_build_object('label', 'Support', 'href', '/support'),
        jsonb_build_object('label', 'Store policies', 'href', '/policies'),
        jsonb_build_object('label', 'Rate SeoulGlow', 'href', '/rate-us')
      )
    ),
    jsonb_build_object(
      'id', 'about-seoulglow',
      'title', 'SeoulGlow',
      'links', jsonb_build_array(
        jsonb_build_object('label', 'About the platform', 'href', '/about')
      )
    ),
    jsonb_build_object(
      'id', 'your-account',
      'title', 'Your account',
      'links', jsonb_build_array(
        jsonb_build_object('label', 'Profile', 'href', '/profile'),
        jsonb_build_object('label', 'Order history', 'href', '/orders'),
        jsonb_build_object('label', 'Shopping bag', 'href', '/cart')
      )
    )
  ),
  'copyright', '© SeoulGlow. All rights reserved.',
  'aboutBody', '',
  'policiesBody', '',
  'footerExploreLinks', '[]'::jsonb,
  'footerAccountLinks', '[]'::jsonb
)
WHERE setting_id = 1;

COMMIT;
