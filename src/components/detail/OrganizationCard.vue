<template>
  <div class="divide-y divide-gray-200">
    <!-- Organization Header -->
    <div class="p-4">
      <div class="flex items-start gap-4">
        <!-- Icon -->
        <div class="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl" :class="typeIconBg">
          <BuildingOffice2Icon class="h-7 w-7" :class="typeIconColor" />
        </div>
        
        <!-- Details -->
        <div class="min-w-0 flex-1">
          <h2 class="text-xl font-bold text-gray-900">{{ displayName }}</h2>
          
          <!-- Institution name for SalesTargets -->
          <p v-if="institutionName" class="text-sm text-gray-600 mt-0.5">
            {{ institutionName }}
          </p>
          
          <!-- Badges -->
          <div class="mt-2 flex flex-wrap gap-2">
            <span 
              v-if="organization?.type"
              class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
              :class="typeBadgeClasses"
            >
              {{ organization.type }}
            </span>
            <span 
              v-if="conference"
              class="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
            >
              <AcademicCapIcon class="h-3 w-3" />
              {{ conference }}
            </span>
            <span 
              v-if="!isSalesTarget && organization?.approved"
              class="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700"
            >
              <CheckBadgeIcon class="mr-1 h-3 w-3" />
              Approved
            </span>
            <span 
              v-else-if="!isSalesTarget"
              class="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700"
            >
              <ClockIcon class="mr-1 h-3 w-3" />
              Pending
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Location Section -->
    <div v-if="hasLocation" class="p-4">
      <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <MapPinIcon class="h-4 w-4 text-gray-500" />
        Location
      </h3>
      <p class="text-sm text-gray-700">{{ locationDisplay }}</p>
    </div>

    <!-- Aliases (only for OrganizationRootItem) -->
    <div v-if="!isSalesTarget && asOrgRoot?.aliases?.length" class="p-4">
      <h3 class="mb-3 text-sm font-semibold text-gray-900">Also Known As</h3>
      <div class="flex flex-wrap gap-2">
        <span 
          v-for="alias in asOrgRoot?.aliases" 
          :key="alias"
          class="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
        >
          {{ alias }}
        </span>
      </div>
    </div>

    <!-- Tags Section -->
    <div v-if="hasTags" class="p-4">
      <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <TagIcon class="h-4 w-4 text-gray-500" />
        Tags
      </h3>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="tag in tags"
          :key="tag"
          class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
          :class="getTagClass(tag)"
        >
          {{ formatTag(tag) }}
        </span>
      </div>
    </div>

    <!-- Primary Contact Section -->
    <div v-if="hasPrimaryContact" class="p-4">
      <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <UserIcon class="h-4 w-4 text-gray-500" />
        Primary Contact
      </h3>
      <div class="rounded-xl bg-gray-50 p-4 space-y-2.5">
        <div v-if="primaryContact?.name" class="flex items-center gap-2">
          <span class="text-sm font-medium text-gray-900">{{ primaryContact.name }}</span>
          <span v-if="primaryContact.title" class="text-xs text-gray-500">• {{ primaryContact.title }}</span>
        </div>
        <a 
          v-if="primaryContact?.email"
          :href="`mailto:${primaryContact.email}`"
          class="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
        >
          <EnvelopeIcon class="h-4 w-4" />
          {{ primaryContact.email }}
        </a>
        <a 
          v-if="primaryContact?.phone"
          :href="`tel:${primaryContact.phone}`"
          class="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
        >
          <PhoneIcon class="h-4 w-4" />
          {{ primaryContact.phone }}
        </a>
      </div>
    </div>

    <!-- Website & Social Links -->
    <div v-if="hasLinks" class="p-4">
      <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
        <LinkIcon class="h-4 w-4 text-gray-500" />
        Links
      </h3>
      <div class="flex flex-wrap gap-2">
        <a
          v-if="primaryWebsite"
          :href="primaryWebsite"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 text-sm transition-colors"
        >
          <GlobeAltIcon class="h-4 w-4" />
          Website
        </a>
        <a
          v-if="socialMedia?.instagram"
          :href="`https://instagram.com/${socialMedia.instagram.replace('@', '')}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 text-pink-700 hover:from-purple-200 hover:to-pink-200 text-sm transition-colors"
        >
          <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
          Instagram
        </a>
        <a
          v-if="socialMedia?.facebook"
          :href="socialMedia.facebook.startsWith('http') ? socialMedia.facebook : `https://facebook.com/${socialMedia.facebook}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 text-sm transition-colors"
        >
          <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
          Facebook
        </a>
        <a
          v-if="socialMedia?.twitter"
          :href="`https://twitter.com/${socialMedia.twitter.replace('@', '')}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800 text-sm transition-colors"
        >
          <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          X / Twitter
        </a>
        <a
          v-if="socialMedia?.linkedin"
          :href="socialMedia.linkedin.startsWith('http') ? socialMedia.linkedin : `https://linkedin.com/company/${socialMedia.linkedin}`"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white hover:bg-blue-800 text-sm transition-colors"
        >
          <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          LinkedIn
        </a>
      </div>
    </div>

    <!-- Additional Links -->
    <div v-if="additionalLinks?.length" class="p-4">
      <h3 class="mb-3 text-sm font-semibold text-gray-900">Additional Resources</h3>
      <div class="space-y-2">
        <a
          v-for="link in additionalLinks"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 hover:underline"
        >
          <ArrowTopRightOnSquareIcon class="h-4 w-4 flex-shrink-0" />
          {{ link.label || link.url }}
        </a>
      </div>
    </div>

    <!-- Description/Mission (only for OrganizationRootItem) -->
    <div v-if="!isSalesTarget && (asOrgRoot?.details?.description || asOrgRoot?.details?.mission)" class="p-4">
      <h3 class="mb-3 text-sm font-semibold text-gray-900">About</h3>
      <p v-if="asOrgRoot?.details?.description" class="text-sm text-gray-600 leading-relaxed">
        {{ asOrgRoot.details.description }}
      </p>
      <div v-if="asOrgRoot?.details?.mission" class="mt-3">
        <span class="text-xs font-medium text-gray-500 uppercase tracking-wider">Mission</span>
        <p class="mt-1 text-sm text-gray-600 italic leading-relaxed">
          "{{ asOrgRoot.details.mission }}"
        </p>
      </div>
    </div>

    <!-- Quick Stats (only for OrganizationRootItem) -->
    <div v-if="!isSalesTarget && hasStats" class="p-4">
      <h3 class="mb-3 text-sm font-semibold text-gray-900">Quick Stats</h3>
      <div class="grid grid-cols-2 gap-3">
        <div v-if="asOrgRoot?.details?.memberCount" class="rounded-lg bg-gray-50 p-3">
          <p class="text-2xl font-bold text-gray-900">{{ asOrgRoot.details.memberCount.toLocaleString() }}</p>
          <p class="text-xs text-gray-500">Members</p>
        </div>
        <div v-if="asOrgRoot?.details?.legalInfo?.foundedYear" class="rounded-lg bg-gray-50 p-3">
          <p class="text-2xl font-bold text-gray-900">{{ asOrgRoot.details.legalInfo.foundedYear }}</p>
          <p class="text-xs text-gray-500">Founded</p>
        </div>
      </div>
    </div>

    <!-- Research Needed Alert (when data is sparse) -->
    <div v-if="needsResearch" class="p-4">
      <div class="rounded-xl bg-amber-50 border border-amber-200 p-4">
        <div class="flex items-start gap-3">
          <ExclamationTriangleIcon class="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div class="flex-1">
            <h4 class="text-sm font-semibold text-amber-800">Help Improve This Page</h4>
            <p class="text-sm text-amber-700 mt-1">
              This organization is missing some information. 
              <span class="font-medium">{{ missingDataItems.join(', ') }}</span> 
              {{ missingDataItems.length === 1 ? 'is' : 'are' }} needed.
            </p>
            <ul class="mt-2 text-xs text-amber-600 space-y-1">
              <li v-for="item in missingDataItems" :key="item" class="flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Contribute CTA -->
    <div v-if="!hasRichData" class="p-4">
      <div class="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-4">
        <div class="flex items-start gap-3">
          <SparklesIcon class="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 class="text-sm font-semibold text-blue-800">Know More About This Organization?</h4>
            <p class="text-sm text-blue-700 mt-1">
              Help the community by adding contact information, social links, or other details. 
              Click the edit button above to contribute!
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Technical Details (collapsed by default) -->
    <details class="border-t border-gray-200">
      <summary class="px-4 py-3 text-sm font-medium text-gray-500 cursor-pointer hover:bg-gray-50 select-none">
        Technical Details
      </summary>
      <div class="px-4 pb-4">
        <dl class="space-y-2 text-sm">
          <div class="flex items-center">
            <dt class="w-24 flex-shrink-0 text-gray-500">ID</dt>
            <dd class="font-mono text-gray-700 text-xs bg-gray-100 px-2 py-0.5 rounded">{{ organization?.id }}</dd>
          </div>
          <div v-if="organization?.type" class="flex items-center">
            <dt class="w-24 flex-shrink-0 text-gray-500">Type</dt>
            <dd class="text-gray-700 capitalize">{{ organization.type }}</dd>
          </div>
          <div class="flex items-center">
            <dt class="w-24 flex-shrink-0 text-gray-500">Status</dt>
            <dd class="text-gray-700">{{ organization?.approved ? 'Approved' : 'Pending Approval' }}</dd>
          </div>
          <div v-if="organization?.sourceMetadata?.createdAt" class="flex items-center">
            <dt class="w-24 flex-shrink-0 text-gray-500">Created</dt>
            <dd class="text-gray-700">{{ formatDate(organization.sourceMetadata.createdAt) }}</dd>
          </div>
          <div v-if="organization?.sourceMetadata?.updatedAt" class="flex items-center">
            <dt class="w-24 flex-shrink-0 text-gray-500">Updated</dt>
            <dd class="text-gray-700">{{ formatDate(organization.sourceMetadata.updatedAt) }}</dd>
          </div>
        </dl>
      </div>
    </details>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { 
  BuildingOffice2Icon,
  CheckBadgeIcon,
  ClockIcon,
  MapPinIcon,
  TagIcon,
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  LinkIcon,
  GlobeAltIcon,
  ArrowTopRightOnSquareIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  AcademicCapIcon
} from '@heroicons/vue/24/outline';
import type { OrganizationRootItem, ContactPerson, SocialPresence, OrganizationLink } from '@/types/organization';
import type { SalesTarget } from '@/types';

// The component can receive either OrganizationRootItem or SalesTarget
interface Props {
  organization?: OrganizationRootItem | SalesTarget | null;
}

const props = defineProps<Props>();

// Detect if this is a SalesTarget (has organizationId property)
const isSalesTarget = computed((): boolean => {
  return !!(props.organization && 'organizationId' in props.organization);
});

// Cast helpers
const asSalesTarget = computed((): SalesTarget | null => {
  return isSalesTarget.value ? (props.organization as SalesTarget) : null;
});

const asOrgRoot = computed((): OrganizationRootItem | null => {
  return !isSalesTarget.value ? (props.organization as OrganizationRootItem) : null;
});

// Unified display name
const displayName = computed((): string => {
  if (isSalesTarget.value && asSalesTarget.value) {
    return asSalesTarget.value.organizationName || asSalesTarget.value.name || 'Organization';
  }
  return props.organization?.name || 'Organization';
});

// Institution name (for SalesTargets)
const institutionName = computed((): string | null => {
  return asSalesTarget.value?.institutionName || null;
});

// Conference (for SalesTargets)
const conference = computed((): string | null => {
  return asSalesTarget.value?.conference || null;
});

// Computed values for data access - handles both data types
const primaryContact = computed((): ContactPerson | null => {
  // SalesTarget has flat contact properties
  if (isSalesTarget.value && asSalesTarget.value) {
    if (asSalesTarget.value.primaryContactName || asSalesTarget.value.primaryContactEmail) {
      return {
        id: 'primary',
        name: asSalesTarget.value.primaryContactName || '',
        email: asSalesTarget.value.primaryContactEmail || undefined,
        isPrimary: true
      };
    }
    return null;
  }
  
  // OrganizationRootItem has nested contacts
  const contacts = asOrgRoot.value?.details?.contacts;
  if (!contacts?.length) return null;
  return contacts.find(c => c.isPrimary) || contacts[0];
});

const socialMedia = computed((): SocialPresence | null => {
  if (isSalesTarget.value && asSalesTarget.value) {
    return {
      website: asSalesTarget.value.website || undefined,
      instagram: asSalesTarget.value.hasInstagram ? '@' : undefined,
      facebook: asSalesTarget.value.hasFacebook ? 'facebook' : undefined
    };
  }
  return asOrgRoot.value?.details?.socialMedia || null;
});

const primaryWebsite = computed((): string | null => {
  if (isSalesTarget.value && asSalesTarget.value) {
    return asSalesTarget.value.website || null;
  }
  return asOrgRoot.value?.details?.links?.primaryWebsite || 
         asOrgRoot.value?.details?.socialMedia?.website || 
         null;
});

const additionalLinks = computed((): OrganizationLink[] => {
  return asOrgRoot.value?.details?.links?.additionalLinks || [];
});

// Tags - unified access
const tags = computed((): string[] => {
  if (isSalesTarget.value && asSalesTarget.value) {
    return asSalesTarget.value.tags || [];
  }
  return asOrgRoot.value?.details?.tags || [];
});

// Location helpers - handles both data types
const hasLocation = computed((): boolean => {
  if (isSalesTarget.value && asSalesTarget.value) {
    return !!(asSalesTarget.value.city || asSalesTarget.value.state);
  }
  const addr = asOrgRoot.value?.details?.primaryAddress;
  return !!(addr?.city || addr?.state);
});

const locationDisplay = computed((): string => {
  if (isSalesTarget.value && asSalesTarget.value) {
    const parts = [asSalesTarget.value.city, asSalesTarget.value.state].filter(Boolean);
    return parts.join(', ');
  }
  const addr = asOrgRoot.value?.details?.primaryAddress;
  if (!addr) return '';
  const parts = [addr.city, addr.state, addr.country].filter(Boolean);
  return parts.join(', ');
});

// Data presence helpers
const hasTags = computed((): boolean => {
  return tags.value.length > 0;
});

const hasPrimaryContact = computed((): boolean => {
  return !!primaryContact.value?.name || !!primaryContact.value?.email;
});

const hasLinks = computed((): boolean => {
  return !!(primaryWebsite.value || 
            socialMedia.value?.instagram || 
            socialMedia.value?.facebook || 
            socialMedia.value?.twitter ||
            socialMedia.value?.linkedin);
});

const hasStats = computed((): boolean => {
  return !!(asOrgRoot.value?.details?.memberCount || 
            asOrgRoot.value?.details?.legalInfo?.foundedYear);
});

const hasRichData = computed((): boolean => {
  return hasPrimaryContact.value || hasLinks.value || hasTags.value || hasStats.value;
});

const needsResearch = computed((): boolean => {
  return missingDataItems.value.length > 0 && missingDataItems.value.length <= 3;
});

const missingDataItems = computed((): string[] => {
  const missing: string[] = [];
  
  if (!hasPrimaryContact.value) {
    missing.push('Contact Information');
  }
  if (!primaryWebsite.value && !socialMedia.value?.instagram && !socialMedia.value?.facebook) {
    missing.push('Website or Social Media');
  }
  if (!hasTags.value) {
    missing.push('Tags/Categories');
  }
  if (!asOrgRoot.value?.details?.description && !isSalesTarget.value) {
    missing.push('Description');
  }
  
  return missing.slice(0, 3); // Only show top 3 missing items
});

// Styling helpers
const typeBadgeClasses = computed((): string => {
  const type = props.organization?.type;
  switch (type) {
    case 'collegiate':
      return 'bg-blue-100 text-blue-700';
    case 'civic':
      return 'bg-green-100 text-green-700';
    case 'religious':
      return 'bg-purple-100 text-purple-700';
    case 'professional':
      return 'bg-indigo-100 text-indigo-700';
    case 'nonprofit':
      return 'bg-emerald-100 text-emerald-700';
    case 'cultural':
      return 'bg-orange-100 text-orange-700';
    case 'sports':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
});

const typeIconBg = computed((): string => {
  const type = props.organization?.type;
  switch (type) {
    case 'collegiate': return 'bg-blue-100';
    case 'civic': return 'bg-green-100';
    case 'religious': return 'bg-purple-100';
    case 'professional': return 'bg-indigo-100';
    case 'nonprofit': return 'bg-emerald-100';
    case 'cultural': return 'bg-orange-100';
    case 'sports': return 'bg-red-100';
    default: return 'bg-gray-100';
  }
});

const typeIconColor = computed((): string => {
  const type = props.organization?.type;
  switch (type) {
    case 'collegiate': return 'text-blue-600';
    case 'civic': return 'text-green-600';
    case 'religious': return 'text-purple-600';
    case 'professional': return 'text-indigo-600';
    case 'nonprofit': return 'text-emerald-600';
    case 'cultural': return 'text-orange-600';
    case 'sports': return 'text-red-600';
    default: return 'text-gray-600';
  }
});

// Tag styling
function getTagClass(tag: string): string {
  const tagLower = tag.toLowerCase();
  
  if (tagLower === 'sorority' || tagLower === 'panhellenic') {
    return 'bg-pink-100 text-pink-700';
  }
  if (tagLower === 'fraternity' || tagLower === 'ifc') {
    return 'bg-blue-100 text-blue-700';
  }
  if (tagLower === 'nphc' || tagLower === 'divine_nine') {
    return 'bg-purple-100 text-purple-700';
  }
  if (tagLower === 'service' || tagLower === 'civic') {
    return 'bg-green-100 text-green-700';
  }
  if (tagLower === 'honor_society' || tagLower === 'academic') {
    return 'bg-amber-100 text-amber-700';
  }
  if (tagLower === 'professional') {
    return 'bg-indigo-100 text-indigo-700';
  }
  
  return 'bg-gray-100 text-gray-700';
}

function formatTag(tag: string): string {
  return tag.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  } catch {
    return dateStr;
  }
}
</script>
