((wp) => {
  const { createElement: el, Fragment } = wp.element;
  const { __ } = wp.i18n;
  const { InspectorControls, useBlockProps } = wp.blockEditor;
  const { PanelBody, Placeholder, TextControl, TextareaControl } = wp.components;
  const defaults = window.quietjarBlock;

  const fields = [
    { name: "headline", label: __("Headline", "quietjar"), control: TextControl },
    { name: "body", label: __("Text", "quietjar"), control: TextareaControl },
    { name: "action", label: __("Button label", "quietjar"), control: TextControl },
    {
      name: "goal",
      label: __("Goal", "quietjar"),
      control: TextControl,
      help: __("Starts with qg_. Use this to show another goal on this page.", "quietjar"),
    },
  ];

  function edit({ attributes, setAttributes }) {
    const value = (name) => attributes[name] || defaults[name];
    const instructions = defaults.ready
      ? value("body") || __("Visitors see your support button here.", "quietjar")
      : __("Add your site key under Settings > QuietJar to show the button.", "quietjar");

    return el(
      Fragment,
      null,
      el(
        InspectorControls,
        null,
        el(
          PanelBody,
          { title: __("This button", "quietjar") },
          fields.map(({ name, label, control, help }) =>
            el(control, {
              key: name,
              label,
              help,
              value: attributes[name],
              placeholder: defaults[name],
              onChange: (next) => setAttributes({ [name]: next }),
              __next40pxDefaultSize: true,
              __nextHasNoMarginBottom: true,
            }),
          ),
        ),
      ),
      el(
        "div",
        useBlockProps(),
        el(Placeholder, {
          icon: "heart",
          label: value("headline") || "QuietJar",
          instructions,
        }),
      ),
    );
  }

  wp.blocks.registerBlockType("quietjar/button", { edit, save: () => null });
})(window.wp);
