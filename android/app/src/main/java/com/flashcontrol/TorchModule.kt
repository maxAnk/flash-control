package com.flashcontrol

import android.content.Context
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.os.Build
import com.facebook.react.bridge.*

class TorchModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val cm =
        reactContext.getSystemService(Context.CAMERA_SERVICE) as CameraManager

    override fun getName() = "TorchModule"

    private fun torchId(): String? =
        cm.cameraIdList.firstOrNull {
            cm.getCameraCharacteristics(it)
                .get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
        }

    private fun maxLevel(id: String): Int {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val m = cm.getCameraCharacteristics(id)
                .get(CameraCharacteristics.FLASH_INFO_STRENGTH_MAXIMUM_LEVEL)
            if (m != null) return m
        }
        return 1
    }

    @ReactMethod
    fun getMaxLevel(promise: Promise) {
        try {
            val id = torchId()
            promise.resolve(if (id == null) 0 else maxLevel(id))
        } catch (e: Exception) {
            promise.reject("TORCH_ERROR", e)
        }
    }

    @ReactMethod
    fun setLevel(level: Int, promise: Promise) {
        try {
            val id = torchId() ?: return promise.reject("NO_FLASH", "No flash")
            val max = maxLevel(id)
            if (level <= 0) {
                cm.setTorchMode(id, false)
            } else if (max > 1 && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                cm.turnOnTorchWithStrengthLevel(id, level.coerceIn(1, max))
            } else {
                cm.setTorchMode(id, true)
            }
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("TORCH_ERROR", e)
        }
    }
}