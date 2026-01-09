import * as yup from 'yup';

/**
 * Form field definition type
 */
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'url' | 'number' | 'textarea' | 'select' | 'checkbox';
  placeholder?: string;
  description?: string;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
}

/**
 * Contact person schema
 */
const contactPersonSchema = yup.object({
  id: yup.string(),
  name: yup.string().required('Contact name is required'),
  title: yup.string().nullable(),
  email: yup.string().email('Invalid email').nullable(),
  phone: yup.string().nullable(),
  isPrimary: yup.boolean().default(false)
});

/**
 * Address schema
 */
const addressSchema = yup.object({
  street1: yup.string().nullable(),
  street2: yup.string().nullable(),
  city: yup.string().nullable(),
  state: yup.string().max(2, 'Use 2-letter state code').nullable(),
  zipCode: yup.string().matches(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code').nullable(),
  country: yup.string().nullable()
});

/**
 * Legal info schema
 */
const legalInfoSchema = yup.object({
  ein: yup.string().matches(/^\d{2}-\d{7}$/, 'EIN format: XX-XXXXXXX').nullable(),
  taxExemptStatus: yup.string().nullable(),
  incorporationState: yup.string().max(2, 'Use 2-letter state code').nullable(),
  foundedYear: yup.number().min(1800).max(new Date().getFullYear()).nullable()
});

/**
 * Links schema
 */
const organizationLinksSchema = yup.object({
  primaryWebsite: yup.string().url('Invalid URL').nullable(),
  additionalLinks: yup.array().of(yup.object({
    label: yup.string().required('Link label is required'),
    url: yup.string().url('Invalid URL').required('URL is required'),
    type: yup.string().oneOf(['official', 'social', 'resource', 'other']).nullable()
  })).default([])
});

/**
 * Organization details schema
 */
const organizationDetailsSchema = yup.object({
  contacts: yup.array().of(contactPersonSchema).default([]),
  primaryAddress: addressSchema.nullable(),
  mailingAddress: addressSchema.nullable(),
  legalInfo: legalInfoSchema.nullable(),
  links: organizationLinksSchema.nullable(),
  description: yup.string().max(5000, 'Description too long').nullable(),
  mission: yup.string().max(2000, 'Mission too long').nullable(),
  memberCount: yup.number().positive().nullable(),
  socialMedia: yup.object({
    website: yup.string().url('Invalid URL').nullable(),
    instagram: yup.string().nullable(),
    twitter: yup.string().nullable(),
    facebook: yup.string().nullable(),
    linkedin: yup.string().nullable()
  }).nullable()
});

/**
 * Organization edit form schema
 */
export const organizationSchema = yup.object({
  name: yup
    .string()
    .required('Organization name is required')
    .min(2, 'Name must be at least 2 characters'),
  
  aliases: yup
    .array()
    .of(yup.string())
    .default([]),
  
  type: yup
    .string()
    .oneOf([
      'collegiate', 
      'civic', 
      'religious', 
      'sports', 
      'professional', 
      'hobbyist', 
      'cultural',
      'business',
      'nonprofit',
      'general'
    ])
    .nullable(),
  
  approved: yup.boolean().default(false),
  
  details: organizationDetailsSchema.nullable()
});

export type OrganizationFormValues = yup.InferType<typeof organizationSchema>;

/**
 * Field definitions for the basic organization form
 */
export const organizationFormFields: FormField[] = [
  {
    name: 'name',
    label: 'Organization Name',
    type: 'text',
    placeholder: 'Enter organization name',
    required: true
  },
  {
    name: 'aliases',
    label: 'Aliases (comma-separated)',
    type: 'text',
    placeholder: 'Alias 1, Alias 2, ...',
    description: 'Enter comma-separated alternative names'
  },
  {
    name: 'type',
    label: 'Type',
    type: 'select',
    placeholder: 'Select organization type',
    options: [
      { value: 'collegiate', label: 'Collegiate' },
      { value: 'civic', label: 'Civic' },
      { value: 'religious', label: 'Religious' },
      { value: 'sports', label: 'Sports' },
      { value: 'professional', label: 'Professional' },
      { value: 'hobbyist', label: 'Hobbyist' },
      { value: 'cultural', label: 'Cultural' },
      { value: 'business', label: 'Business' },
      { value: 'nonprofit', label: 'Nonprofit' },
      { value: 'general', label: 'General' }
    ]
  },
  {
    name: 'approved',
    label: 'Approved',
    type: 'checkbox'
  }
];

/**
 * Field definitions for contact information
 */
export const contactFormFields: FormField[] = [
  {
    name: 'details.contacts.0.name',
    label: 'Contact Name',
    type: 'text',
    placeholder: 'Primary contact name'
  },
  {
    name: 'details.contacts.0.title',
    label: 'Title',
    type: 'text',
    placeholder: 'e.g., President, Advisor'
  },
  {
    name: 'details.contacts.0.email',
    label: 'Email',
    type: 'text',
    placeholder: 'contact@example.com'
  },
  {
    name: 'details.contacts.0.phone',
    label: 'Phone',
    type: 'text',
    placeholder: '(555) 123-4567'
  }
];

/**
 * Field definitions for address information
 */
export const addressFormFields: FormField[] = [
  {
    name: 'details.primaryAddress.street1',
    label: 'Street Address',
    type: 'text',
    placeholder: '123 Main St'
  },
  {
    name: 'details.primaryAddress.street2',
    label: 'Address Line 2',
    type: 'text',
    placeholder: 'Suite 100'
  },
  {
    name: 'details.primaryAddress.city',
    label: 'City',
    type: 'text',
    placeholder: 'City'
  },
  {
    name: 'details.primaryAddress.state',
    label: 'State',
    type: 'text',
    placeholder: 'AL'
  },
  {
    name: 'details.primaryAddress.zipCode',
    label: 'ZIP Code',
    type: 'text',
    placeholder: '12345'
  }
];

/**
 * Field definitions for legal information
 */
export const legalFormFields: FormField[] = [
  {
    name: 'details.legalInfo.ein',
    label: 'EIN (Tax ID)',
    type: 'text',
    placeholder: '12-3456789',
    description: 'Employer Identification Number'
  },
  {
    name: 'details.legalInfo.taxExemptStatus',
    label: 'Tax Exempt Status',
    type: 'select',
    placeholder: 'Select status',
    options: [
      { value: '501(c)(3)', label: '501(c)(3) - Charitable' },
      { value: '501(c)(4)', label: '501(c)(4) - Social Welfare' },
      { value: '501(c)(6)', label: '501(c)(6) - Business League' },
      { value: '501(c)(7)', label: '501(c)(7) - Social Club' },
      { value: 'other', label: 'Other' }
    ]
  },
  {
    name: 'details.legalInfo.foundedYear',
    label: 'Founded Year',
    type: 'number',
    placeholder: '1990'
  }
];

/**
 * Field definitions for links/websites
 */
export const linksFormFields: FormField[] = [
  {
    name: 'details.links.primaryWebsite',
    label: 'Primary Website',
    type: 'url',
    placeholder: 'https://example.org',
    description: 'The main official website for this organization'
  }
];

/**
 * Field definitions for social media
 */
export const socialFormFields: FormField[] = [
  {
    name: 'details.socialMedia.website',
    label: 'Website (Legacy)',
    type: 'url',
    placeholder: 'https://example.org',
    description: 'Deprecated - use Links tab for primary website'
  },
  {
    name: 'details.socialMedia.instagram',
    label: 'Instagram',
    type: 'text',
    placeholder: '@handle or full URL'
  },
  {
    name: 'details.socialMedia.twitter',
    label: 'Twitter/X',
    type: 'text',
    placeholder: '@handle or full URL'
  },
  {
    name: 'details.socialMedia.facebook',
    label: 'Facebook',
    type: 'text',
    placeholder: 'Page name or URL'
  },
  {
    name: 'details.socialMedia.linkedin',
    label: 'LinkedIn',
    type: 'text',
    placeholder: 'Company page URL'
  },
  {
    name: 'details.socialMedia.youtube',
    label: 'YouTube',
    type: 'text',
    placeholder: 'Channel URL'
  },
  {
    name: 'details.socialMedia.tiktok',
    label: 'TikTok',
    type: 'text',
    placeholder: '@handle or full URL'
  }
];

/**
 * All detail fields grouped by section
 */
export const organizationDetailFieldGroups = [
  {
    id: 'basic',
    title: 'Basic Information',
    fields: organizationFormFields
  },
  {
    id: 'links',
    title: 'Website & Links',
    fields: linksFormFields
  },
  {
    id: 'contact',
    title: 'Contact Information',
    fields: contactFormFields
  },
  {
    id: 'address',
    title: 'Address',
    fields: addressFormFields
  },
  {
    id: 'legal',
    title: 'Legal Information',
    fields: legalFormFields
  },
  {
    id: 'social',
    title: 'Social Media',
    fields: socialFormFields
  }
];

