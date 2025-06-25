export const widgets = [
  {
    type: "DataTable"
  },
  {
    type: "Integrated DataTable"
  },
  {
    type: "Charts",
    subtypes: [
      "Bar",
      "Line",
      "Pie",
      "Area"
    ]
  },
  {
    type: "Title"
  },
  {
    type: "Text"
  },
]

// add more widget types as needed
export type WidgetType = typeof widgets[number]['type'];
export type ChartSubtype = typeof widgets[1]['subtypes'][number];