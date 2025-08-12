<template>
  <div>
    <v-row>
      <v-col cols="12">
        <div class="d-flex justify-space-between align-center mb-4">
          <h1 class="text-h4">My Shows</h1>
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="showAddDialog = true"
          >
            Add Show
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-text>
            <v-row>
              <v-col cols="12" md="4">
                <v-select
                  v-model="selectedStatus"
                  :items="statusOptions"
                  label="Filter by Status"
                  clearable
                  prepend-icon="mdi-filter"
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-text-field
                  v-model="searchQuery"
                  label="Search shows"
                  prepend-icon="mdi-magnify"
                  clearable
                />
              </v-col>
              <v-col cols="12" md="4">
                <v-select
                  v-model="sortBy"
                  :items="sortOptions"
                  label="Sort by"
                  prepend-icon="mdi-sort"
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Shows Grid -->
    <v-row>
      <v-col
        v-for="show in filteredShows"
        :key="show.id"
        cols="12"
        sm="6"
        md="4"
        lg="3"
      >
        <ShowCard
          :show="show"
          @click="viewShow(show.id)"
          @status-change="updateShowStatus"
        />
      </v-col>
    </v-row>

    <!-- Empty State -->
    <v-row v-if="filteredShows.length === 0">
      <v-col cols="12" class="text-center">
        <v-card>
          <v-card-text>
            <v-icon size="64" color="grey-lighten-1" class="mb-4">
              mdi-television-off
            </v-icon>
            <h3 class="text-h5 mb-2">No shows found</h3>
            <p class="text-body-1 text-grey">
              {{ searchQuery || selectedStatus ? 'Try adjusting your filters' : 'Add your first show to get started' }}
            </p>
            <v-btn
              v-if="!searchQuery && !selectedStatus"
              color="primary"
              class="mt-4"
              @click="showAddDialog = true"
            >
              Add Your First Show
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Add Show Dialog -->
    <AddShowDialog
      v-model="showAddDialog"
      @show-added="handleShowAdded"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ShowCard from '@/components/ShowCard.vue'
import AddShowDialog from '@/components/AddShowDialog.vue'
import { apiService, type Show } from '@/services/apiService'

// Load shows from backend API
const shows = ref<any[]>([])
const isLoading = ref(false)

const loadShows = async () => {
  isLoading.value = true
  try {
    const backendShows = await apiService.getShows()
    // Transform backend shows to match frontend expectations
    shows.value = backendShows.map(show => ({
      id: show.id,
      title: show.title,
      status: show.status?.toLowerCase().replace('_', '-') || 'watching',
      progress: 0, // TODO: Calculate from episodes
      totalEpisodes: 0, // TODO: Get from episodes
      image: show.posterPath ? `https://image.tmdb.org/t/p/w500${show.posterPath}` : '',
      rating: 0, // TODO: Get from TMDB
      lastWatched: show.updatedAt || null
    }))
  } catch (error) {
    console.error('Failed to load shows:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadShows()
})

const router = useRouter()
const showAddDialog = ref(false)
const selectedStatus = ref('')
const searchQuery = ref('')
const sortBy = ref('title')

const statusOptions = [
  { title: 'Watching', value: 'watching' },
  { title: 'Completed', value: 'completed' },
  { title: 'Plan to Watch', value: 'plan_to_watch' },
  { title: 'Dropped', value: 'dropped' }
]

const sortOptions = [
  { title: 'Title', value: 'title' },
  { title: 'Recently Watched', value: 'last-watched' },
  { title: 'Rating', value: 'rating' },
  { title: 'Progress', value: 'progress' }
]

const filteredShows = computed(() => {
  let filtered = shows.value

  // Filter by status
  if (selectedStatus.value) {
    filtered = filtered.filter(show => show.status === selectedStatus.value)
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(show => 
      show.title.toLowerCase().includes(query)
    )
  }

  // Sort shows
  filtered.sort((a, b) => {
    switch (sortBy.value) {
      case 'title':
        return a.title.localeCompare(b.title)
      case 'last-watched':
        return new Date(b.lastWatched).getTime() - new Date(a.lastWatched).getTime()
      case 'rating':
        return b.rating - a.rating
      case 'progress':
        return b.progress - a.progress
      default:
        return 0
    }
  })

  return filtered
})

const viewShow = (id: number) => {
  router.push(`/show/${id}`)
}

const updateShowStatus = (showId: number, newStatus: string) => {
  const show = shows.value.find(s => s.id === showId)
  if (show) {
    show.status = newStatus
  }
}

const handleShowAdded = async (newShow: any) => {
  // Reload shows from backend to get the latest data
  await loadShows()
  showAddDialog.value = false
}
</script>
