<template>
  <div class="login-page">

    <div class="bg-shape bg-shape-top-right" aria-hidden="true"></div>
    <div class="bg-shape bg-shape-bottom-left" aria-hidden="true"></div>

    <main class="login-card">

      <section class="card-left-panel">
        <h2 class="welcome-heading">Bem-vindo de volta!</h2>

        <div class="logo-container relative w-full max-w-[280px] aspect-square flex items-center justify-center">

          <img
            src="@/assets/logo-borda-branca.png"
            alt="Logo ToolTrack"
            class="object-cover w-full h-full select-none"
          />

          <img
            src="@/assets/texto-branco.png"
            alt="ToolTrack"
            class="object-cover w-full h-full absolute inset-0 select-none pointer-events-none texto"
          />
        </div>

        <div class="left-spacer" aria-hidden="true"></div>
      </section>

      <section class="card-right-panel">
        <h1 class="login-title">Login</h1>

        <div v-if="error" class="error-banner" role="alert">
          <span>{{ error }}</span>
          <button type="button" class="btn-clear-error" @click="authStore.clearError">✕</button>
        </div>

        <form class="login-form" @submit.prevent="handleLogin">

          <InputField
            id="email"
            v-model="credentials.email"
            placeholder="Email"
            icon="email"
            type="email"
            required
            :disabled="isLoading"
          />

          <InputField
            id="senha"
            v-model="credentials.password"
            placeholder="Senha"
            icon="lock"
            type="password"
            required
            :disabled="isLoading"
          />

          <div class="btn-wrapper">
            <button
              type="submit"
              class="btn-entrar"
              :class="{ 'is-loading': isLoading }"
              :disabled="isLoading"
            >
              <span v-if="!isLoading">Entrar</span>
              <span v-else class="loader-spinner" aria-label="Carregando..."></span>
            </button>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import InputField from '../components/InputField.vue'

const router = useRouter()
const authStore = useAuthStore()
const { credentials, isLoading, error } = storeToRefs(authStore)

async function handleLogin() {
  try {
    await authStore.login(credentials.value)
    router.push('/')
  } catch (err) {
    console.error('Falha no login:', err)
  }
}
</script>

<style scoped>

.login-page {
  position: relative;
  width: 100vw;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #0F1620;
  overflow: hidden;
  padding: 20px;
  box-sizing: border-box;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.bg-shape {
  display: none;
}

.login-card {
  position: relative;
  z-index: 2;
  display: flex;
  width: 860px;
  max-width: 95vw;
  min-height: 500px;
  background-color: #18212E;
  box-shadow: none;
  border: 1px solid #2A3647;
  border-radius: 2px;
}

.card-left-panel {
  flex: 0 0 42%;
  background-color: #111B2E;
  padding: 42px 36px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  border-right: 1px solid #2A3647;
}

.welcome-heading {
  margin: 0;
  width: 100%;
  color: #E6EBF2;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 24px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: left;
}

.logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 10px 0;
}

.texto{
  margin-top: 40px;
}

.left-spacer {
  height: 24px;
  width: 100%;
}

.card-right-panel {
  flex: 1;
  background-color: #18212E;
  padding: 48px 44px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.login-title {
  margin: 0 0 28px 0;
  color: #E6EBF2;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 32px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: center;
}

.login-form {
  width: 100%;
  max-width: 310px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.btn-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

.btn-entrar {
  position: relative;
  background-color: #0B4FB3;
  color: #ffffff;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 15px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 8px 38px;
  border-radius: 2px;
  border: 1px solid #0B4FB3;
  outline: none;
  cursor: pointer;
  transition: all 0.15s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 130px;
}

.btn-entrar:hover:not(:disabled) {
  background-color: #093F8F;
  border-color: #093F8F;
}

.btn-entrar:active:not(:disabled) {
  background-color: #073275;
}

.btn-entrar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loader-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-banner {
  width: 100%;
  max-width: 310px;
  background-color: rgba(220, 38, 38, 0.15);
  border: 1px solid rgba(220, 38, 38, 0.4);
  color: #F87171;
  padding: 8px 12px;
  border-radius: 2px;
  font-size: 12px;
  font-family: 'Inter', sans-serif;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.btn-clear-error {
  background: none;
  border: none;
  color: #F87171;
  font-size: 14px;
  cursor: pointer;
  padding: 0 4px;
}

@media (max-width: 768px) {
  .login-card {
    flex-direction: column;
    width: 100%;
    max-width: 420px;
    min-height: auto;
  }

  .card-left-panel {
    flex: none;
    padding: 32px 24px;
    border-right: none;
    border-bottom: 1px solid #2A3647;
  }

  .welcome-heading {
    text-align: center;
    margin-bottom: 12px;
  }

  .card-right-panel {
    padding: 36px 24px;
  }
}
</style>
