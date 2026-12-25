<template>
  <div class="app">
    <!-- Header -->
    <header class="header">
      <div class="brand">
        <div class="brand-icon">
          <QrToolboxLogo />
        </div>
        <div>
          <h2>二维码工具箱</h2>
        </div>
      </div>
      <div class="setting-icon">
        <FuncSetting class="outline" />
        <FuncSettingFill class="fill" />
      </div>
    </header>

    <!-- Input -->
    <section class="input-section">
      <label>当前信息</label>
      <div class="input-wrapper">
        <input
          v-model="input"
          placeholder="输入文本或网址..."
          @keydown.enter="generate"
        />
        <button v-if="input" class="clear-btn" @click="input = ''" title="清空">
          ×
        </button>
      </div>
    </section>

    <!-- Actions -->
    <section class="operate">
      <button class="action primary" @click="generate">
        <span class="icon"> <FuncGenerate /> </span>
        生成
      </button>
      <button class="action" @click="copyInput">
        <span class="icon"> <FuncCopy /> </span>
        复制
      </button>
      <button class="action" @click="screenshot">
        <span class="icon"> <FuncScan /> </span>
        截取
      </button>
      <button class="action" @click="download">
        <span class="icon"> <FuncDownload /> </span>
        保存
      </button>
    </section>

    <!-- QR Preview -->
    <section class="qr">
      <div class="qr-frame">
        <div class="qr-placeholder" v-if="!qrSrc">
          <p>二维码将在这里显示</p>
        </div>
        <img v-else :src="qrSrc" alt="二维码" />
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer"><span class="status-dot"></span>{{ info }}</footer>
  </div>
</template>

<script lang="ts" setup>
import "@/style/qr-genetor.scss";

import QrToolboxLogo from "@/assets/svg/qr-toolbox-logo.svg";
import FuncGenerate from "@/assets/svg/func-generate.svg";
import FuncCopy from "@/assets/svg/func-copy.svg";
import FuncScan from "@/assets/svg/func-scan.svg";
import FuncDownload from "@/assets/svg/func-download.svg";
import FuncSetting from "@/assets/svg/func-setting.svg";
import FuncSettingFill from "@/assets/svg/func-setting-fill.svg";

defineOptions({
  name: "QRGenerator",
});
import QRCode from "qrcode";
const input = ref<string>("");
const qrSrc = ref<string>("");
const info = ref<string>("支持二维码生成与网页截图识别");

onMounted(async () => {
  const data = await browser.storage.session.get("qrScanResult");

  if (typeof data.qrScanResult === "string") {
    input.value = data.qrScanResult;
    await browser.storage.session.remove("qrScanResult");
  } else {
    const [tab] = await browser.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab?.url) {
      input.value = tab.url;
    }
  }
  generate();
});

const generate = async () => {
  try {
    if (!input.value) return;
    qrSrc.value = await QRCode.toDataURL(input.value, {
      width: 220,
      margin: 0,
      color: { dark: "#000000", light: "#ffffff" },
    });
    onSuccess();
  } catch (e) {
    alert("生成失败");
    console.error(e);
  }
};

const copyInput = () => {
  try {
    if (!input.value) return;
    navigator.clipboard.writeText(input.value);
    onSuccess();
  } catch (e) {
    alert("复制失败");
    console.error(e);
  }
};

const download = async () => {
  try {
    if (!qrSrc.value) return;
    const a = document.createElement("a");
    a.href = qrSrc.value;
    a.download = "qrcode.png";
    a.style.position = "absolute";
    a.style.visibility = "hidden";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onSuccess();
  } catch (e) {
    alert("下载失败");
    console.error(e);
  }
};

const screenshot = async () => {
  await browser.runtime.sendMessage({
    type: "START_QR_SCAN",
  });
  window.close();
};

const onSuccess = () => {
  info.value = "操作已成功";
  setTimeout(() => {
    info.value = "支持二维码生成与网页截图识别";
  }, 1000);
};
</script>
