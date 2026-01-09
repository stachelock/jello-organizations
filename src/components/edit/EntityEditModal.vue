<template>
  <TransitionRoot as="template" :show="isOpen">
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
        <div class="fixed inset-0 bg-gray-500/75 transition-opacity" />
      </TransitionChild>

      <div class="fixed inset-0 z-10 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center">
          <TransitionChild
            as="template"
            enter="ease-out duration-300"
            enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enter-to="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leave-from="opacity-100 translate-y-0 sm:scale-100"
            leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <DialogPanel class="relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl">
              <!-- Header -->
              <div class="border-b border-gray-200 bg-gray-50 px-6 py-4">
                <div class="flex items-center justify-between">
                  <DialogTitle class="text-lg font-semibold text-gray-900">
                    Edit {{ typeLabel }}
                  </DialogTitle>
                  <div class="flex items-center gap-3">
                    <!-- Protection Badge -->
                    <span 
                      v-if="isProtected"
                      class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700"
                    >
                      <ShieldCheckIcon class="h-3.5 w-3.5" />
                      Protected
                    </span>
                    <button
                      type="button"
                      class="rounded-md text-gray-400 hover:text-gray-500"
                      @click="handleClose"
                    >
                      <XMarkIcon class="h-6 w-6" />
                    </button>
                  </div>
                </div>
                
                <!-- Tabs for Organization type -->
                <div v-if="props.entityType === 'organization'" class="mt-4">
                  <nav class="-mb-px flex space-x-4">
                    <button
                      v-for="tab in tabs"
                      :key="tab.id"
                      type="button"
                      :class="[
                        'px-3 py-2 text-sm font-medium rounded-t-lg transition-colors',
                        activeTab === tab.id
                          ? 'bg-white text-blue-600 border-t border-x border-gray-200'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                      ]"
                      @click="activeTab = tab.id"
                    >
                      <component :is="tab.icon" class="inline h-4 w-4 mr-1.5" />
                      {{ tab.title }}
                    </button>
                  </nav>
                </div>
              </div>

              <!-- Form -->
              <form @submit.prevent="handleSubmit" class="px-6 py-4 max-h-[60vh] overflow-y-auto">
                <div class="space-y-4">
                  <div
                    v-for="field in currentTabFields"
                    :key="field.name"
                  >
                    <label 
                      :for="field.name"
                      class="block text-sm font-medium text-gray-700"
                    >
                      {{ field.label }}
                      <span v-if="field.required" class="text-red-500">*</span>
                    </label>
                    
                    <!-- Text Input -->
                    <input
                      v-if="field.type === 'text' || field.type === 'url' || field.type === 'number'"
                      :id="field.name"
                      :type="field.type"
                      v-model="formData[field.name]"
                      :placeholder="field.placeholder"
                      class="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    />
                    
                    <!-- Textarea -->
                    <textarea
                      v-else-if="field.type === 'textarea'"
                      :id="field.name"
                      v-model="formData[field.name]"
                      :placeholder="field.placeholder"
                      rows="3"
                      class="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    />
                    
                    <!-- Select -->
                    <select
                      v-else-if="field.type === 'select'"
                      :id="field.name"
                      v-model="formData[field.name]"
                      class="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    >
                      <option value="">{{ field.placeholder || 'Select...' }}</option>
                      <option 
                        v-for="option in field.options" 
                        :key="option.value" 
                        :value="option.value"
                      >
                        {{ option.label }}
                      </option>
                    </select>
                    
                    <!-- Checkbox -->
                    <div v-else-if="field.type === 'checkbox'" class="mt-2 flex items-center">
                      <input
                        :id="field.name"
                        type="checkbox"
                        v-model="formData[field.name]"
                        class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label :for="field.name" class="ml-2 text-sm text-gray-600">
                        {{ field.label }}
                      </label>
                    </div>

                    <!-- Description -->
                    <p v-if="field.description" class="mt-1 text-xs text-gray-500">
                      {{ field.description }}
                    </p>

                    <!-- Field Error -->
                    <p v-if="errors[field.name]" class="mt-1 text-xs text-red-500">
                      {{ errors[field.name] }}
                    </p>
                  </div>
                </div>

                <!-- Source Metadata Display -->
                <div v-if="props.entityData?.sourceMetadata" class="mt-6 border-t border-gray-200 pt-4">
                  <h4 class="text-sm font-medium text-gray-500 mb-2">Data Source Info</h4>
                  <dl class="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div>
                      <dt class="text-gray-400">Source</dt>
                      <dd class="capitalize">{{ props.entityData.sourceMetadata.primarySource }}</dd>
                    </div>
                    <div>
                      <dt class="text-gray-400">Last Updated</dt>
                      <dd>{{ formatDate(props.entityData.sourceMetadata.updatedAt) }}</dd>
                    </div>
                    <div v-if="props.entityData.sourceMetadata.lastScrapedAt">
                      <dt class="text-gray-400">Last Scraped</dt>
                      <dd>{{ formatDate(props.entityData.sourceMetadata.lastScrapedAt) }}</dd>
                    </div>
                    <div v-if="props.entityData.sourceMetadata.verifiedAt">
                      <dt class="text-gray-400">Verified</dt>
                      <dd>{{ formatDate(props.entityData.sourceMetadata.verifiedAt) }}</dd>
                    </div>
                  </dl>
                </div>

                <!-- Error Alert -->
                <div 
                  v-if="submitError" 
                  class="mt-4 rounded-lg bg-red-50 p-4"
                >
                  <div class="flex">
                    <ExclamationTriangleIcon class="h-5 w-5 text-red-400" />
                    <div class="ml-3">
                      <p class="text-sm text-red-700">{{ submitError }}</p>
                    </div>
                  </div>
                </div>

                <!-- Footer -->
                <div class="mt-6 flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <button
                      v-if="!isProtected"
                      type="button"
                      class="text-xs text-amber-600 hover:text-amber-700 flex items-center gap-1"
                      @click="handleProtect"
                    >
                      <ShieldCheckIcon class="h-4 w-4" />
                      Mark as Protected
                    </button>
                  </div>
                  <div class="flex space-x-3">
                    <UiButton
                      type="button"
                      label="Cancel"
                      theme="light"
                      @click="handleClose"
                    />
                    <UiButton
                      type="submit"
                      label="Save Changes"
                      theme="primary"
                      :loading="isSaving"
                      :disabled="!isValid || isSaving"
                    />
                  </div>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive, markRaw } from 'vue';
import { 
  Dialog, 
  DialogPanel, 
  DialogTitle, 
  TransitionChild, 
  TransitionRoot 
} from '@headlessui/vue';
import { 
  XMarkIcon, 
  ExclamationTriangleIcon, 
  ShieldCheckIcon,
  UserIcon,
  MapPinIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
  InformationCircleIcon,
  LinkIcon
} from '@heroicons/vue/24/outline';
import { firestore, doc, updateDoc } from '@/firebase/firestore';
import type { EntityType } from '@/types';
import UiButton from '@/components/ui/UiButton.vue';

// Import schemas
import { universitySchema, universityFormFields } from '@/schemas/universitySchema';
import { 
  organizationSchema, 
  organizationFormFields,
  linksFormFields,
  contactFormFields,
  addressFormFields,
  legalFormFields,
  socialFormFields,
  type FormField
} from '@/schemas/organizationSchema';
import { msaSchema, msaFormFields } from '@/schemas/msaSchema';

// Props
interface Props {
  open?: boolean;
  entityType?: EntityType;
  entityData?: any;
}

const props = withDefaults(defineProps<Props>(), {
  open: false
});

// Emits
const emit = defineEmits<{
  'close': [];
  'saved': [entity: { type: EntityType; data: any }];
}>();

// State
const formData = reactive<Record<string, any>>({});
const errors = reactive<Record<string, string>>({});
const isSaving = ref(false);
const submitError = ref<string | null>(null);
const activeTab = ref('basic');

// Tab definitions for organization
const tabs = [
  { id: 'basic', title: 'Basic', icon: markRaw(InformationCircleIcon) },
  { id: 'links', title: 'Links', icon: markRaw(LinkIcon) },
  { id: 'contact', title: 'Contact', icon: markRaw(UserIcon) },
  { id: 'address', title: 'Address', icon: markRaw(MapPinIcon) },
  { id: 'legal', title: 'Legal', icon: markRaw(BuildingOfficeIcon) },
  { id: 'social', title: 'Social', icon: markRaw(GlobeAltIcon) }
];

// Computed
const isOpen = computed((): boolean => Boolean(props.open && props.entityType));

const isProtected = computed(() => 
  props.entityData?.sourceMetadata?.isProtected || false
);

const typeLabel = computed(() => {
  switch (props.entityType) {
    case 'university': return 'University';
    case 'msa': return 'Metro Area';
    case 'organization': return 'Organization';
    default: return 'Entity';
  }
});

const formFields = computed((): FormField[] => {
  switch (props.entityType) {
    case 'university': return universityFormFields as FormField[];
    case 'msa': return msaFormFields as FormField[];
    case 'organization': return organizationFormFields;
    default: return [];
  }
});

const currentTabFields = computed((): FormField[] => {
  if (props.entityType !== 'organization') {
    return formFields.value;
  }
  
  switch (activeTab.value) {
    case 'basic': return organizationFormFields;
    case 'links': return linksFormFields;
    case 'contact': return contactFormFields;
    case 'address': return addressFormFields;
    case 'legal': return legalFormFields;
    case 'social': return socialFormFields;
    default: return organizationFormFields;
  }
});

const validationSchema = computed(() => {
  switch (props.entityType) {
    case 'university': return universitySchema;
    case 'msa': return msaSchema;
    case 'organization': return organizationSchema;
    default: return null;
  }
});

const collectionName = computed(() => {
  switch (props.entityType) {
    case 'university': return 'universities';
    case 'msa': return 'msa';
    case 'organization': return 'organizations';
    default: return '';
  }
});

const isValid = computed(() => {
  return Object.keys(errors).length === 0;
});

// Watch for entity data changes to populate form
watch(() => props.entityData, (newData) => {
  if (newData) {
    Object.keys(formData).forEach(key => delete formData[key]);
    Object.assign(formData, flattenObject(newData));
  }
  activeTab.value = 'basic';
}, { immediate: true, deep: true });

// Methods
function formatDate(dateString?: string): string {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString();
  } catch {
    return dateString;
  }
}

function flattenObject(obj: any, prefix = ''): Record<string, any> {
  const result: Record<string, any> = {};
  
  for (const key in obj) {
    const value = obj[key];
    const newKey = prefix ? `${prefix}.${key}` : key;
    
    // Skip metadata fields for form editing
    if (key === 'sourceMetadata' || key === 'editHistory' || key === 'protectedFields') {
      continue;
    }
    
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, newKey));
    } else if (Array.isArray(value)) {
      // Handle arrays of objects (like contacts) specially
      if (value.length > 0 && typeof value[0] === 'object') {
        value.forEach((item, index) => {
          Object.assign(result, flattenObject(item, `${newKey}.${index}`));
        });
      } else {
        // Convert simple arrays to comma-separated strings
        result[newKey] = value.join(', ');
      }
    } else {
      result[newKey] = value;
    }
  }
  
  return result;
}

function unflattenObject(obj: Record<string, any>): any {
  const result: any = {};
  
  for (const key in obj) {
    const keys = key.split('.');
    let current = result;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      // Check if next key is a number (array index)
      const nextIsArrayIndex = /^\d+$/.test(keys[i + 1]);
      
      if (!current[k]) {
        current[k] = nextIsArrayIndex ? [] : {};
      }
      current = current[k];
    }
    
    let value = obj[key];
    
    // Convert comma-separated strings back to arrays for certain fields
    if (typeof value === 'string' && 
        (key === 'aliases' || key === 'major_cities' || key.endsWith('.tags') || key.endsWith('.categories'))) {
      value = value.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
    
    current[keys[keys.length - 1]] = value;
  }
  
  return result;
}

async function validate(): Promise<boolean> {
  Object.keys(errors).forEach(key => delete errors[key]);
  
  if (!validationSchema.value) {
    return true;
  }

  try {
    const dataToValidate = unflattenObject(formData);
    await validationSchema.value.validate(dataToValidate, { abortEarly: false });
    return true;
  } catch (err: any) {
    if (err.inner) {
      err.inner.forEach((e: any) => {
        errors[e.path] = e.message;
      });
    }
    return false;
  }
}

async function handleSubmit() {
  submitError.value = null;
  
  const isFormValid = await validate();
  if (!isFormValid) {
    return;
  }

  isSaving.value = true;

  try {
    const dataToSave = unflattenObject(formData);
    const entityId = props.entityData?.id;
    
    if (!entityId || !collectionName.value) {
      throw new Error('Missing entity ID or collection name');
    }

    // Build update data with source metadata
    const updateData: any = {
      ...dataToSave,
      updatedAt: new Date().toISOString()
    };
    
    // If entity wasn't protected, mark it as protected after manual edit
    if (!isProtected.value) {
      updateData['sourceMetadata.primarySource'] = 'manual';
      updateData['sourceMetadata.isProtected'] = true;
      updateData['sourceMetadata.protectedAt'] = new Date().toISOString();
    }

    const docRef = doc(firestore, collectionName.value, entityId);
    await updateDoc(docRef, updateData);

    emit('saved', {
      type: props.entityType!,
      data: { id: entityId, ...dataToSave }
    });
    
    handleClose();
  } catch (error: any) {
    console.error('[EntityEditModal] Save failed:', error);
    submitError.value = error.message || 'Failed to save changes';
  } finally {
    isSaving.value = false;
  }
}

async function handleProtect() {
  if (!props.entityData?.id || !collectionName.value) return;
  
  try {
    const docRef = doc(firestore, collectionName.value, props.entityData.id);
    await updateDoc(docRef, {
      'sourceMetadata.isProtected': true,
      'sourceMetadata.protectedAt': new Date().toISOString()
    });
    
    // Refresh data
    emit('saved', {
      type: props.entityType!,
      data: { ...props.entityData, sourceMetadata: { ...props.entityData.sourceMetadata, isProtected: true } }
    });
  } catch (error) {
    console.error('[EntityEditModal] Protect failed:', error);
  }
}

function handleClose() {
  Object.keys(errors).forEach(key => delete errors[key]);
  submitError.value = null;
  activeTab.value = 'basic';
  emit('close');
}
</script>

