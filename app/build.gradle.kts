plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "kz.sanbazar.app"
    compileSdk = 36

    
    defaultConfig {
        val appId = providers.gradleProperty("SANBAZAR_ADMOB_APP").orNull
            ?: "ca-app-pub-2340350968605616~9224215798"
        val unit = providers.gradleProperty("SANBAZAR_ADMOB_OPEN").orNull
            ?: "ca-app-pub-2340350968605616/7911134129"
        val configured = !appId.isNullOrBlank() && !unit.isNullOrBlank()
        manifestPlaceholders["adsApp"] = if (configured) appId!! else "ca-app-pub-3940256099942544~3347511713"
        resValue("string","open_unit", if (configured) unit!! else "")
        applicationId = "kz.sanbazar.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 24
        versionName = "2.0.10"
    }

    buildTypes {
        debug {
            manifestPlaceholders["adsApp"] = "ca-app-pub-3940256099942544~3347511713"
            resValue("string","open_unit","ca-app-pub-3940256099942544/9257395921")
        }
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

base {
    archivesName.set("SanBazar-v${android.defaultConfig.versionName}")
}

dependencies {
    implementation("com.google.android.ump:user-messaging-platform:4.0.0")
    implementation("com.google.android.gms:play-services-ads:24.9.0")
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
