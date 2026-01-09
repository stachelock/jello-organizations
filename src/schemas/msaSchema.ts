import * as yup from 'yup';

/**
 * MSA (Metro Statistical Area) edit form schema
 */
export const msaSchema = yup.object({
  name: yup
    .string()
    .required('MSA name is required')
    .min(2, 'Name must be at least 2 characters'),
  
  primary_city: yup
    .string()
    .required('Primary city is required'),
  
  state: yup
    .string()
    .required('State is required'),
  
  population: yup
    .number()
    .positive('Population must be positive')
    .nullable(),
  
  major_cities: yup
    .array()
    .of(yup.string())
    .default([])
});

export type MsaFormValues = yup.InferType<typeof msaSchema>;

/**
 * Field definitions for the MSA form
 */
export const msaFormFields = [
  {
    name: 'name',
    label: 'MSA Name',
    type: 'text',
    placeholder: 'Enter MSA name (e.g., New York-Newark-Jersey City)',
    required: true
  },
  {
    name: 'primary_city',
    label: 'Primary City',
    type: 'text',
    placeholder: 'Enter primary city',
    required: true
  },
  {
    name: 'state',
    label: 'State',
    type: 'text',
    placeholder: 'Enter state abbreviation',
    required: true
  },
  {
    name: 'population',
    label: 'Population',
    type: 'number',
    placeholder: 'Enter population'
  },
  {
    name: 'major_cities',
    label: 'Major Cities (comma-separated)',
    type: 'text',
    placeholder: 'City 1, City 2, City 3...',
    description: 'Enter comma-separated list of major cities in this metro area'
  }
];

