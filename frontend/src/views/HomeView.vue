<template>
  <div>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="text-h4">
            Welcome to TV Watch
          </v-card-title>
          <v-card-text>
            <p class="text-body-1">
              Track your TV shows and get smart suggestions for what to watch during meals.
            </p>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="4">
        <v-card @click="$router.push('/suggestions')" class="cursor-pointer">
          <v-card-title>
            <v-icon size="large" color="primary" class="mr-2">mdi-lightbulb</v-icon>
            Get Suggestion
          </v-card-title>
          <v-card-text>
            Get a recommendation for what to watch right now
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card @click="$router.push('/shows')" class="cursor-pointer">
          <v-card-title>
            <v-icon size="large" color="primary" class="mr-2">mdi-television</v-icon>
            My Shows
          </v-card-title>
          <v-card-text>
            Manage your TV shows and track your progress
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card @click="getRandomPick" class="cursor-pointer">
          <v-card-title>
            <v-icon size="large" color="primary" class="mr-2">mdi-dice-multiple</v-icon>
            Random Pick
          </v-card-title>
          <v-card-text>
            Can't decide? Let us pick something random for you
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { apiService } from '@/services/apiService';

const router = useRouter();

const getRandomPick = async () => {
  try {
    const randomShow = await apiService.getRandomPick();
    if (randomShow) {
      router.push(`/show/${randomShow.show.id}`);
    }
  } catch (error) {
    console.error('Failed to get random pick:', error);
  }
}
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}
</style>
