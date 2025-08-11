<template>
  <v-app>
    <v-app-bar>
      <v-app-bar-title>TV Watch</v-app-bar-title>
      <v-spacer></v-spacer>
      <v-btn to="/" prepend-icon="mdi-home">Home</v-btn>
      <v-btn to="/shows" prepend-icon="mdi-television">My Shows</v-btn>
      <v-btn to="/suggestions" prepend-icon="mdi-lightbulb">Suggestions</v-btn>
    </v-app-bar>

    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
// Component logic will go here
</script>

<style>
#app {
  font-family: 'Roboto', sans-serif;
}
</style>
