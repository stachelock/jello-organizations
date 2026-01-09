import * as yup from 'yup';

/**
 * University edit form schema
 */
export const universitySchema = yup.object({
  name: yup
    .string()
    .required('University name is required')
    .min(2, 'Name must be at least 2 characters'),
  
  location: yup.object({
    city: yup.string().required('City is required'),
    state: yup.string().required('State is required'),
    country: yup.string().default('USA'),
    lat: yup.number().nullable(),
    lng: yup.number().nullable()
  }),
  
  conference: yup.string().nullable(),
  
  platform: yup.string().nullable(),
  
  organizations_url: yup
    .string()
    .url('Must be a valid URL')
    .nullable(),
  
  verified: yup.boolean().default(false),
  
  active_in_scraper: yup.boolean().default(false),
  
  notes: yup.string().nullable()
});

export type UniversityFormValues = yup.InferType<typeof universitySchema>;

/**
 * Field definitions for the university form
 */
export const universityFormFields = [
  {
    name: 'name',
    label: 'University Name',
    type: 'text',
    placeholder: 'Enter university name',
    required: true
  },
  {
    name: 'location.city',
    label: 'City',
    type: 'text',
    placeholder: 'Enter city',
    required: true
  },
  {
    name: 'location.state',
    label: 'State',
    type: 'text',
    placeholder: 'Enter state abbreviation',
    required: true
  },
  {
    name: 'conference',
    label: 'Conference',
    type: 'select',
    placeholder: 'Select conference',
    options: [
      { value: 'sec', label: 'SEC' },
      { value: 'big-ten', label: 'Big Ten' },
      { value: 'big-12', label: 'Big 12' },
      { value: 'acc', label: 'ACC' },
      { value: 'aac', label: 'AAC' },
      { value: 'pac-12', label: 'Pac-12' },
      { value: 'ivy-league', label: 'Ivy League' },
      { value: 'big-east', label: 'Big East' },
      { value: 'other', label: 'Other' }
    ]
  },
  {
    name: 'platform',
    label: 'Platform',
    type: 'select',
    placeholder: 'Select platform',
    options: [
      { value: 'campuslabs', label: 'Campus Labs' },
      { value: 'campusgroups', label: 'Campus Groups' },
      { value: 'orgsync', label: 'OrgSync' },
      { value: 'api', label: 'API' },
      { value: 'custom', label: 'Custom' }
    ]
  },
  {
    name: 'organizations_url',
    label: 'Organizations URL',
    type: 'url',
    placeholder: 'https://...'
  },
  {
    name: 'verified',
    label: 'Verified',
    type: 'checkbox'
  },
  {
    name: 'active_in_scraper',
    label: 'Active in Scraper',
    type: 'checkbox'
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea',
    placeholder: 'Additional notes...'
  }
];

