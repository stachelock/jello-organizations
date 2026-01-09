<template>
  <TransitionRoot appear :show="isOpen" as="template">
    <Dialog as="div" class="relative z-50" @close="handleClose">
      <!-- Backdrop -->
      <TransitionChild
        as="template"
        enter="ease-out duration-300"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="ease-in duration-200"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild
            as="template"
            enter="ease-out duration-300"
            enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enter-to="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leave-from="opacity-100 translate-y-0 sm:scale-100"
            leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <DialogPanel class="relative w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all">
              <!-- Header -->
              <div class="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                <div class="flex items-center justify-between">
                  <div>
                    <DialogTitle class="text-lg font-bold text-white">
                      Edit Organization
                    </DialogTitle>
                    <p class="text-sm text-white/80 mt-0.5">{{ organizationName }}</p>
                  </div>
                  <button
                    type="button"
                    class="rounded-lg p-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                    @click="handleClose"
                  >
                    <XMarkIcon class="h-5 w-5" />
                  </button>
                </div>
              </div>

              <!-- Loading state -->
              <div v-if="isLoadingOrg" class="px-6 py-12 flex flex-col items-center justify-center">
                <div class="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
                <p class="mt-3 text-sm text-gray-500">Loading organization...</p>
              </div>

              <!-- Form -->
              <form v-else @submit.prevent="handleSubmit" class="px-6 py-5 space-y-6 max-h-[70vh] overflow-y-auto">
                <!-- Basic Info Section -->
                <div class="space-y-4">
                  <h3 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <BuildingOffice2Icon class="h-4 w-4 text-gray-500" />
                    Basic Information
                  </h3>

                  <!-- Name -->
                  <div>
                    <label for="org-name" class="block text-sm font-medium text-gray-700 mb-1.5">
                      Organization Name *
                    </label>
                    <input
                      id="org-name"
                      v-model="formData.name"
                      type="text"
                      required
                      class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Enter organization name"
                    />
                  </div>

                  <!-- Type -->
                  <div>
                    <label for="org-type" class="block text-sm font-medium text-gray-700 mb-1.5">
                      Type
                    </label>
                    <select
                      id="org-type"
                      v-model="formData.type"
                      class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="">Select type...</option>
                      <option v-for="opt in typeOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                      </option>
                    </select>
                  </div>

                  <!-- Aliases -->
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1.5">
                      Aliases (other names)
                    </label>
                    <div class="space-y-2">
                      <div 
                        v-for="(alias, index) in formData.aliases" 
                        :key="index"
                        class="flex items-center gap-2"
                      >
                        <input
                          v-model="formData.aliases[index]"
                          type="text"
                          class="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                          placeholder="Alias name"
                        />
                        <button
                          type="button"
                          class="p-2 text-gray-400 hover:text-red-500 transition-colors"
                          @click="removeAlias(index)"
                        >
                          <TrashIcon class="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        @click="addAlias"
                      >
                        <PlusIcon class="h-4 w-4" />
                        Add Alias
                      </button>
                    </div>
                  </div>

                  <!-- Description -->
                  <div>
                    <label for="org-description" class="block text-sm font-medium text-gray-700 mb-1.5">
                      Description
                    </label>
                    <textarea
                      id="org-description"
                      v-model="formData.description"
                      rows="3"
                      class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Brief description of the organization..."
                    ></textarea>
                  </div>
                </div>

                <!-- Contact Information Section -->
                <div class="border-t border-gray-200 pt-5 space-y-4">
                  <h3 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <UserIcon class="h-4 w-4 text-gray-500" />
                    Primary Contact
                  </h3>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="contact-name" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Contact Name
                      </label>
                      <input
                        id="contact-name"
                        v-model="formData.contact.name"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Jane Smith"
                      />
                    </div>
                    <div>
                      <label for="contact-title" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Title/Position
                      </label>
                      <input
                        id="contact-title"
                        v-model="formData.contact.title"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="President, Advisor, etc."
                      />
                    </div>
                    <div>
                      <label for="contact-email" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        v-model="formData.contact.email"
                        type="email"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="contact@example.org"
                      />
                    </div>
                    <div>
                      <label for="contact-phone" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Phone
                      </label>
                      <input
                        id="contact-phone"
                        v-model="formData.contact.phone"
                        type="tel"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="(555) 123-4567"
                      />
                    </div>
                  </div>
                </div>

                <!-- Location Section -->
                <div class="border-t border-gray-200 pt-5 space-y-4">
                  <h3 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <MapPinIcon class="h-4 w-4 text-gray-500" />
                    Location
                  </h3>

                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label for="location-city" class="block text-sm font-medium text-gray-700 mb-1.5">
                        City
                      </label>
                      <input
                        id="location-city"
                        v-model="formData.location.city"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Atlanta"
                      />
                    </div>
                    <div>
                      <label for="location-state" class="block text-sm font-medium text-gray-700 mb-1.5">
                        State
                      </label>
                      <input
                        id="location-state"
                        v-model="formData.location.state"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="GA"
                      />
                    </div>
                    <div>
                      <label for="location-country" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Country
                      </label>
                      <input
                        id="location-country"
                        v-model="formData.location.country"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="USA"
                      />
                    </div>
                  </div>
                </div>

                <!-- Website & Social Section -->
                <div class="border-t border-gray-200 pt-5 space-y-4">
                  <h3 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <LinkIcon class="h-4 w-4 text-gray-500" />
                    Website & Social Media
                  </h3>

                  <div>
                    <label for="website" class="block text-sm font-medium text-gray-700 mb-1.5">
                      Website
                    </label>
                    <input
                      id="website"
                      v-model="formData.social.website"
                      type="url"
                      class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="https://www.example.org"
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="instagram" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Instagram
                      </label>
                      <div class="relative">
                        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">@</span>
                        <input
                          id="instagram"
                          v-model="formData.social.instagram"
                          type="text"
                          class="w-full pl-8 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                          placeholder="username"
                        />
                      </div>
                    </div>
                    <div>
                      <label for="twitter" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Twitter/X
                      </label>
                      <div class="relative">
                        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">@</span>
                        <input
                          id="twitter"
                          v-model="formData.social.twitter"
                          type="text"
                          class="w-full pl-8 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                          placeholder="username"
                        />
                      </div>
                    </div>
                    <div>
                      <label for="facebook" class="block text-sm font-medium text-gray-700 mb-1.5">
                        Facebook
                      </label>
                      <input
                        id="facebook"
                        v-model="formData.social.facebook"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Page URL or username"
                      />
                    </div>
                    <div>
                      <label for="linkedin" class="block text-sm font-medium text-gray-700 mb-1.5">
                        LinkedIn
                      </label>
                      <input
                        id="linkedin"
                        v-model="formData.social.linkedin"
                        type="text"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Company URL or name"
                      />
                    </div>
                  </div>
                </div>

                <!-- Tags Section -->
                <div class="border-t border-gray-200 pt-5 space-y-4">
                  <h3 class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <TagIcon class="h-4 w-4 text-gray-500" />
                    Tags & Categories
                  </h3>

                  <div class="space-y-2">
                    <div class="flex flex-wrap gap-2">
                      <span 
                        v-for="(tag, index) in formData.tags" 
                        :key="index"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm"
                        :class="getTagClass(tag)"
                      >
                        {{ formatTag(tag) }}
                        <button
                          type="button"
                          class="text-current opacity-60 hover:opacity-100"
                          @click="removeTag(index)"
                        >
                          <XMarkIcon class="h-3.5 w-3.5" />
                        </button>
                      </span>
                    </div>
                    <div class="flex gap-2">
                      <input
                        v-model="newTag"
                        type="text"
                        class="flex-1 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Add a tag..."
                        @keydown.enter.prevent="addTag"
                      />
                      <button
                        type="button"
                        class="px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        @click="addTag"
                      >
                        <PlusIcon class="h-4 w-4" />
                      </button>
                    </div>
                    <!-- Tag suggestions -->
                    <div class="flex flex-wrap gap-1.5 pt-2">
                      <span class="text-xs text-gray-500 mr-1">Suggestions:</span>
                      <button
                        v-for="suggestion in availableTagSuggestions"
                        :key="suggestion"
                        type="button"
                        class="px-2 py-0.5 text-xs rounded-full border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 transition-colors"
                        @click="addTagSuggestion(suggestion)"
                      >
                        + {{ formatTag(suggestion) }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Admin Section -->
                <div class="border-t border-gray-200 pt-5 space-y-4">
                  <h3 class="text-sm font-semibold text-gray-900">Status</h3>
                  
                  <div class="flex items-center gap-3">
                    <input
                      id="org-approved"
                      v-model="formData.approved"
                      type="checkbox"
                      class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label for="org-approved" class="text-sm font-medium text-gray-700">
                      Approved Organization
                    </label>
                  </div>
                </div>

                <!-- Error message -->
                <div v-if="error" class="rounded-lg bg-red-50 p-3 border border-red-100">
                  <div class="flex items-start gap-2">
                    <ExclamationTriangleIcon class="h-5 w-5 text-red-400 flex-shrink-0" />
                    <p class="text-sm text-red-700">{{ error }}</p>
                  </div>
                </div>
              </form>

              <!-- Footer -->
              <div class="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
                <p class="text-xs text-gray-500">
                  * Required fields
                </p>
                <div class="flex items-center gap-3">
                  <button
                    type="button"
                    class="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                    @click="handleClose"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    :disabled="isSaving || isLoadingOrg || !formData.name"
                    @click="handleSubmit"
                  >
                    <span v-if="isSaving" class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    {{ isSaving ? 'Saving...' : 'Save Changes' }}
                  </button>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { 
  Dialog, 
  DialogPanel, 
  DialogTitle, 
  TransitionChild, 
  TransitionRoot 
} from '@headlessui/vue';
import { 
  XMarkIcon, 
  PlusIcon, 
  TrashIcon,
  ExclamationTriangleIcon,
  BuildingOffice2Icon,
  UserIcon,
  MapPinIcon,
  LinkIcon,
  TagIcon
} from '@heroicons/vue/24/outline';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/firestore';
import type { SalesTarget, OrganizationType } from '@/types';

interface Props {
  open?: boolean;
  salesTarget?: SalesTarget | null;
}

interface OrganizationData {
  id: string;
  name: string;
  type: OrganizationType | null;
  aliases: string[];
  approved: boolean;
  details?: {
    description?: string;
    tags?: string[];
    contacts?: Array<{
      id: string;
      name: string;
      title?: string;
      email?: string;
      phone?: string;
      isPrimary?: boolean;
    }>;
    primaryAddress?: {
      city?: string;
      state?: string;
      country?: string;
    };
    socialMedia?: {
      website?: string;
      instagram?: string;
      twitter?: string;
      facebook?: string;
      linkedin?: string;
    };
    links?: {
      primaryWebsite?: string;
    };
    [key: string]: unknown;
  };
}

const props = withDefaults(defineProps<Props>(), {
  open: false,
  salesTarget: null
});

const emit = defineEmits<{
  close: [];
  saved: [data: OrganizationData];
}>();

// State
const isLoadingOrg = ref(false);
const isSaving = ref(false);
const error = ref<string | null>(null);
const newTag = ref('');
const originalData = ref<OrganizationData | null>(null);

const formData = reactive<{
  name: string;
  type: OrganizationType | '';
  aliases: string[];
  description: string;
  tags: string[];
  approved: boolean;
  contact: {
    name: string;
    title: string;
    email: string;
    phone: string;
  };
  location: {
    city: string;
    state: string;
    country: string;
  };
  social: {
    website: string;
    instagram: string;
    twitter: string;
    facebook: string;
    linkedin: string;
  };
}>({
  name: '',
  type: '',
  aliases: [],
  description: '',
  tags: [],
  approved: false,
  contact: {
    name: '',
    title: '',
    email: '',
    phone: ''
  },
  location: {
    city: '',
    state: '',
    country: ''
  },
  social: {
    website: '',
    instagram: '',
    twitter: '',
    facebook: '',
    linkedin: ''
  }
});

// Computed
const isOpen = computed(() => props.open && props.salesTarget !== null);
const organizationName = computed(() => props.salesTarget?.organizationName || 'Organization');

// Type options
const typeOptions: Array<{ value: OrganizationType; label: string }> = [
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
];

// Common tag suggestions
const tagSuggestions = [
  'sorority',
  'fraternity',
  'panhellenic',
  'nphc',
  'ifc',
  'divine_nine',
  'service',
  'honor_society',
  'professional',
  'academic',
  'cultural',
  'sports'
];

const availableTagSuggestions = computed(() => {
  return tagSuggestions.filter(tag => !formData.tags.includes(tag));
});

// Load organization data when modal opens
watch(() => [props.open, props.salesTarget], async ([open, target]) => {
  if (open && target) {
    await loadOrganization((target as SalesTarget).organizationId);
  }
}, { immediate: true });

async function loadOrganization(orgId: string): Promise<void> {
  isLoadingOrg.value = true;
  error.value = null;
  
  try {
    const docRef = doc(firestore, 'organizations', orgId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data() as OrganizationData;
      originalData.value = { id: docSnap.id, ...data };
      
      // Populate form
      formData.name = data.name || '';
      formData.type = data.type || '';
      formData.aliases = Array.isArray(data.aliases) ? [...data.aliases] : [];
      formData.description = data.details?.description || '';
      formData.tags = Array.isArray(data.details?.tags) ? [...data.details.tags] : [];
      formData.approved = Boolean(data.approved);
      
      // Contact
      const primaryContact = data.details?.contacts?.find(c => c.isPrimary) || data.details?.contacts?.[0];
      formData.contact.name = primaryContact?.name || '';
      formData.contact.title = primaryContact?.title || '';
      formData.contact.email = primaryContact?.email || '';
      formData.contact.phone = primaryContact?.phone || '';
      
      // Location
      formData.location.city = data.details?.primaryAddress?.city || '';
      formData.location.state = data.details?.primaryAddress?.state || '';
      formData.location.country = data.details?.primaryAddress?.country || '';
      
      // Social
      formData.social.website = data.details?.links?.primaryWebsite || data.details?.socialMedia?.website || '';
      formData.social.instagram = data.details?.socialMedia?.instagram || '';
      formData.social.twitter = data.details?.socialMedia?.twitter || '';
      formData.social.facebook = data.details?.socialMedia?.facebook || '';
      formData.social.linkedin = data.details?.socialMedia?.linkedin || '';
    } else {
      // Organization doesn't exist yet - initialize with SalesTarget data
      originalData.value = null;
      resetForm();
      formData.name = props.salesTarget?.organizationName || '';
      formData.type = props.salesTarget?.type || '';
      formData.tags = Array.isArray(props.salesTarget?.tags) ? [...props.salesTarget.tags] : [];
      
      // Location from SalesTarget
      formData.location.city = props.salesTarget?.city || '';
      formData.location.state = props.salesTarget?.state || '';
      
      // Contact from SalesTarget
      formData.contact.name = props.salesTarget?.primaryContactName || '';
      formData.contact.email = props.salesTarget?.primaryContactEmail || '';
      
      // Website from SalesTarget
      formData.social.website = props.salesTarget?.website || '';
    }
  } catch (err: unknown) {
    console.error('[OrganizationEditModal] Load error:', err);
    error.value = 'Failed to load organization data';
  } finally {
    isLoadingOrg.value = false;
  }
}

function resetForm(): void {
  formData.name = '';
  formData.type = '';
  formData.aliases = [];
  formData.description = '';
  formData.tags = [];
  formData.approved = false;
  formData.contact = { name: '', title: '', email: '', phone: '' };
  formData.location = { city: '', state: '', country: '' };
  formData.social = { website: '', instagram: '', twitter: '', facebook: '', linkedin: '' };
}

function addAlias(): void {
  formData.aliases.push('');
}

function removeAlias(index: number): void {
  formData.aliases.splice(index, 1);
}

function addTag(): void {
  const tag = newTag.value.trim().toLowerCase().replace(/\s+/g, '_');
  if (tag && !formData.tags.includes(tag)) {
    formData.tags.push(tag);
    newTag.value = '';
  }
}

function addTagSuggestion(tag: string): void {
  if (!formData.tags.includes(tag)) {
    formData.tags.push(tag);
  }
}

function removeTag(index: number): void {
  formData.tags.splice(index, 1);
}

function formatTag(tag: string): string {
  return tag.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function getTagClass(tag: string): string {
  const tagLower = tag.toLowerCase();
  if (tagLower === 'sorority' || tagLower === 'panhellenic') return 'bg-pink-100 text-pink-700';
  if (tagLower === 'fraternity' || tagLower === 'ifc') return 'bg-blue-100 text-blue-700';
  if (tagLower === 'nphc' || tagLower === 'divine_nine') return 'bg-purple-100 text-purple-700';
  if (tagLower === 'service' || tagLower === 'civic') return 'bg-green-100 text-green-700';
  if (tagLower === 'honor_society' || tagLower === 'academic') return 'bg-amber-100 text-amber-700';
  if (tagLower === 'professional') return 'bg-indigo-100 text-indigo-700';
  return 'bg-gray-100 text-gray-700';
}

async function handleSubmit(): Promise<void> {
  if (!props.salesTarget || !formData.name.trim()) return;
  
  isSaving.value = true;
  error.value = null;
  
  try {
    const orgId = props.salesTarget.organizationId;
    const docRef = doc(firestore, 'organizations', orgId);
    
    // Filter out empty aliases
    const cleanAliases = formData.aliases.filter(a => a.trim() !== '');
    
    // Build contact object if any contact info is provided
    const hasContact = formData.contact.name || formData.contact.email;
    const contactData = hasContact ? [{
      id: 'primary',
      name: formData.contact.name,
      title: formData.contact.title || undefined,
      email: formData.contact.email || undefined,
      phone: formData.contact.phone || undefined,
      isPrimary: true
    }] : undefined;
    
    // Build location object if any location info is provided
    const hasLocation = formData.location.city || formData.location.state;
    const locationData = hasLocation ? {
      city: formData.location.city || undefined,
      state: formData.location.state || undefined,
      country: formData.location.country || undefined
    } : undefined;
    
    // Build social object if any social info is provided
    const hasSocial = formData.social.website || formData.social.instagram || formData.social.twitter || formData.social.facebook || formData.social.linkedin;
    const socialData = hasSocial ? {
      website: formData.social.website || undefined,
      instagram: formData.social.instagram || undefined,
      twitter: formData.social.twitter || undefined,
      facebook: formData.social.facebook || undefined,
      linkedin: formData.social.linkedin || undefined
    } : undefined;
    
    const updateData: Record<string, unknown> = {
      name: formData.name.trim(),
      type: formData.type || null,
      aliases: cleanAliases,
      approved: formData.approved,
      updatedAt: new Date().toISOString()
    };
    
    // Add details fields using dot notation for partial updates
    if (formData.description) {
      updateData['details.description'] = formData.description;
    }
    if (formData.tags.length > 0) {
      updateData['details.tags'] = formData.tags;
    }
    if (contactData) {
      updateData['details.contacts'] = contactData;
    }
    if (locationData) {
      updateData['details.primaryAddress'] = locationData;
    }
    if (socialData) {
      updateData['details.socialMedia'] = socialData;
      if (socialData.website) {
        updateData['details.links.primaryWebsite'] = socialData.website;
      }
    }
    
    // Check if document exists
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      await updateDoc(docRef, updateData);
    } else {
      // Create new document
      await setDoc(docRef, {
        ...updateData,
        createdAt: new Date().toISOString()
      });
    }
    
    emit('saved', {
      id: orgId,
      name: formData.name,
      type: formData.type as OrganizationType | null,
      aliases: cleanAliases,
      approved: formData.approved,
      details: {
        description: formData.description,
        tags: formData.tags,
        contacts: contactData,
        primaryAddress: locationData,
        socialMedia: socialData
      }
    });
    
    handleClose();
  } catch (err: unknown) {
    console.error('[OrganizationEditModal] Save error:', err);
    error.value = err instanceof Error ? err.message : 'Failed to save changes';
  } finally {
    isSaving.value = false;
  }
}

function handleClose(): void {
  error.value = null;
  newTag.value = '';
  emit('close');
}
</script>
