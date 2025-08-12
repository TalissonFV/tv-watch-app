<template>
  <v-card
    class="show-card"
    :class="{ 'cursor-pointer': clickable }"
    @click="$emit('click')"
  >
    <v-img
      :src="show.image || '/placeholder-show.jpg'"
      height="200"
      cover
      class="show-image"
    >
      <template v-slot:placeholder>
        <div class="d-flex align-center justify-center fill-height">
          <v-icon size="48" color="grey-lighten-1">mdi-television</v-icon>
        </div>
      </template>
    </v-img>

    <v-card-text class="pa-4">
      <div class="d-flex justify-space-between align-start mb-2">
        <h3 class="text-h6 font-weight-medium mb-1">{{ show.title }}</h3>
        <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn
              icon="mdi-dots-vertical"
              size="small"
              variant="text"
              v-bind="props"
              @click.stop
            />
          </template>
          <v-list>
            <v-list-item @click="editShow">
              <v-list-item-title>Edit</v-list-item-title>
            </v-list-item>
            <v-list-item @click="deleteShow">
              <v-list-item-title class="text-error">Delete</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>

      <!-- Status Badge -->
      <v-chip
        :color="getStatusColor(show.status)"
        size="small"
        class="mb-3"
        @click.stop="changeStatus"
      >
        {{ getStatusLabel(show.status) }}
      </v-chip>

      <!-- Progress Bar -->
      <div v-if="show.totalEpisodes" class="mb-3">
        <div class="d-flex justify-space-between align-center mb-1">
          <span class="text-caption text-grey">Progress</span>
          <span class="text-caption">{{ show.progress }}%</span>
        </div>
        <v-progress-linear
          :model-value="show.progress"
          :color="getProgressColor(show.progress)"
          height="6"
          rounded
        />
        <div class="text-caption text-grey mt-1">
          {{ Math.round((show.progress / 100) * show.totalEpisodes) }} / {{ show.totalEpisodes }} episodes
        </div>
      </div>

      <!-- Rating -->
      <div v-if="show.rating" class="d-flex align-center mb-2">
        <v-icon size="small" color="amber" class="mr-1">mdi-star</v-icon>
        <span class="text-caption">{{ show.rating }}/10</span>
      </div>

      <!-- Last Watched -->
      <div v-if="show.lastWatched" class="text-caption text-grey">
        Last watched: {{ formatDate(show.lastWatched) }}
      </div>
    </v-card-text>

    <!-- Quick Actions -->
    <v-card-actions class="pa-4 pt-0">
      <v-btn
        size="small"
        color="primary"
        variant="outlined"
        @click.stop="markWatched"
      >
        Mark Watched
      </v-btn>
      <v-spacer />
      <v-btn
        size="small"
        icon="mdi-play"
        @click.stop="playNext"
      />
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Show {
  id: number
  title: string
  status: string
  progress: number
  totalEpisodes?: number
  image?: string
  rating?: number
  lastWatched?: string
}

interface Props {
  show: Show
  clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  clickable: true
})

const emit = defineEmits<{
  click: []
  'status-change': [showId: number, status: string]
}>()

const getStatusColor = (status: string) => {
  switch (status) {
    case 'watching':
      return 'blue'
    case 'completed':
      return 'green'
    case 'plan_to_watch':
      return 'orange'
    case 'dropped':
      return 'red'
    default:
      return 'grey'
  }
}

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'watching':
      return 'Watching'
    case 'completed':
      return 'Completed'
    case 'plan_to_watch':
      return 'Plan to Watch'
    case 'dropped':
      return 'Dropped'
    default:
      return status
  }
}

const getProgressColor = (progress: number) => {
  if (progress >= 80) return 'green'
  if (progress >= 50) return 'orange'
  return 'blue'
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return date.toLocaleDateString()
}

const changeStatus = () => {
  // This would typically open a status selection dialog
  const statuses = ['watching', 'completed', 'plan_to_watch', 'dropped']
  const currentIndex = statuses.indexOf(props.show.status)
  const nextStatus = statuses[(currentIndex + 1) % statuses.length]
  emit('status-change', props.show.id, nextStatus)
}

const editShow = () => {
  // TODO: Implement edit functionality
  console.log('Edit show:', props.show.id)
}

const deleteShow = () => {
  // TODO: Implement delete functionality
  console.log('Delete show:', props.show.id)
}

const markWatched = () => {
  // TODO: Implement mark as watched functionality
  console.log('Mark watched:', props.show.id)
}

const playNext = () => {
  // TODO: Implement play next episode functionality
  console.log('Play next episode:', props.show.id)
}
</script>

<style scoped>
.show-card {
  transition: transform 0.2s ease-in-out;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.show-card:hover {
  transform: translateY(-2px);
}

.cursor-pointer {
  cursor: pointer;
}

.show-image {
  position: relative;
}

.v-card-actions {
  margin-top: auto;
}
</style>
