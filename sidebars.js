export default {
  docs: [
    'Home',
    {type: 'category', label: 'Getting started', items: [
      'Getting-Started', 'Building', 'Web', 'Lifecycle', 'Architecture'
    ]},
    {type: 'category', label: 'Building UI', items: [
      'Containers', 'Text', 'Images', 'Layout', 'Spacer-and-Divider',
      'Progress', 'Text-Input', 'Styling', 'Interaction', 'Floating',
      'Scroll', 'Custom-Drawing', 'Transitions'
    ]},
    {type: 'category', label: 'Reference', items: [
      {type: 'category', label: 'API reference', link: {type: 'doc', id: 'API-Reference'}, items: [
        'api/lifecycle-and-window',
        'api/fonts',
        'api/containers',
        'api/text',
        'api/text-input',
        'api/toggle-and-segmented',
        'api/stepper',
        'api/popup-and-dropdown',
        'api/toast',
        'api/images',
        'api/spacers-and-dividers',
        'api/progress-indicators',
        'api/shadow',
        'api/custom-drawing',
        'api/input',
        'api/interaction',
        'api/scroll-and-clip',
        'api/floating',
        'api/sizing-padding-and-alignment-sugar',
        'api/color-border-and-radius-sugar',
        'api/transitions',
        'api/tasks',
        'api/element-ids-and-strings',
        'api/type-aliases',
        'api/enum-value-aliases',
        'api/compile-time-constants'
      ]},
      'Raylib-Integration', 'Headless-Mode', 'Troubleshooting'
    ]}
  ]
}
