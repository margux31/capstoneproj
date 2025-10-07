<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>
          <div class="logo">
            <img src="../../public/img/cpclogo.jpg" alt="CPC Logo" />
          </div>
        </ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content fullscreen>
        <div id="container">
            <h1>NOTIFICATIONS</h1>
        </div>
      <div id="qr-image-decoder" style="display: none"></div>

      <!-- Footer -->
      <div class="footer">
        <div class="footer-icons">
          <router-link to="/"><ion-icon name="home"></ion-icon></router-link>
          <router-link to="/calendar-page"><ion-icon name="calendar" ></ion-icon></router-link>
          <router-link to="/scanner"><ion-icon name="scan" ></ion-icon></router-link>
          <router-link to="/notifications"><ion-icon name="notifications" class="active"></ion-icon></router-link>
          <router-link to="/profile"><ion-icon name="person"></ion-icon></router-link>
        </div>
        <ion-text><small>&copy; All Rights Reserved PPG 2025.</small></ion-text>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonText,
  IonIcon,
} from '@ionic/vue';
</script>

<style scoped>
.ion-page {
  max-width: 768px;
  margin: 0 auto;
  color: #000;
}
ion-content {
  --background: #f6f6f6;
  padding: 20px;
}
#container {
  text-align: left;
  padding-bottom: 20px;
  height: 100%;
  display: block;
  text-align: center;
}
h1 {
  font-weight: 700;
  text-align: center;
  color: yellow;
  margin: 30px 0 !important;
}
.scanner-box {
  width: 100%;
  max-width: 400px;
  margin: auto;
  background: #000;
}
.scanned-result {
  text-align: center;
  background: #08055e;
  color: #fff;
  padding: 10px;
  margin: 15px auto;
  max-width: 400px;
  border-radius: 8px;
}
.form-container {
  background: #08055e;
  border-radius: 5px;
  padding: 15px;
  margin-top: 20px;
}
.qr-section {
  background: #fff;
  padding: 10px;
  border-radius: 5px;
}
.qr-title {
  font-size: 18px;
  font-weight: 700;
  color: #08055e;
  text-align: center;
  margin-bottom: 10px;
}
.image-preview {
  margin-top: 10px;
  text-align: center;
}
.image-preview img {
  max-width: 100%;
  border-radius: 8px;
  height: 250px;
  object-fit: cover;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.15);
}
.file-btn::part(native) {
  background: none !important;
}
.footer {
  position: sticky;
  bottom: 0;
  width: 100%;
  z-index: 100;
}
.footer-icons {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 10px 0;
  position: absolute;
  width: 100%;
  top: -32px;
}
.footer-icons ion-icon {
  color: #fff;
  cursor: pointer;
  padding: 5px;
  background: #08055e;
  border: 2px solid #fff;
  border-radius: 100%;
  width: 17px;
  height: 17px;
}
ion-icon.active {
  width: 24px;
  height: 24px;
  color: yellow;
}
.footer-bottom {
  background-color: #08055e;
  height: 10px;
  border-bottom-right-radius: 5px;
  border-bottom-left-radius: 5px;
}
ion-text {
  margin: 10px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  font-size: 14px;
}

</style>
