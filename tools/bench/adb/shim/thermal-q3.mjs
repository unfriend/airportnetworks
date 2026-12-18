// A real headset's dumpsys thermalservice, for the adb helper's test (tools/bench/adb/test.mjs; tools/bench/SPEC.md 39.3): a Quest 3's
// report of 18 December 2026, as the owner pasted it (its two temperature sections whole; the static thresholds cut to six lines;
// nothing in it names the device). It showed the fault the helper had: the cached section kept CPU 86.9 to 87.0 C and GPU 86.9 C
// while the current section from the HAL read CPU 66.5 to 68.9 C and GPU 60.3 to 66.5 C. Its type-3 sensors are board sensors
// (soc-usr, pcb*-usr, rf-usr, the cameras) but for surf-virt-usr, the headset's own estimate of its surface; its type-2 ones are
// the cell (battery, the fuel gauge bq27z561-0, the virtual batt-virt-usr) and the power chip's zone (pm8550b_tz). Types 6 and 7
// are the battery current limiter's levels (0.0, -93.0, 1125.0: never a temperature); 4 the USB port, 9 the neural processor:
// neither read. Data only.
export const Q3_THERMAL_2026_12_18 = `IsStatusOverride: false
ThermalEventListeners:
	callbacks: 4
	killed: false
	broadcasts count: -1
ThermalStatusListeners:
	callbacks: 4
	killed: false
	broadcasts count: -1
Thermal Status: 0
Cached temperatures:
	Temperature{mValue=38.190002, mType=9, mName=nspss-0, mStatus=0}
	Temperature{mValue=36.862003, mType=9, mName=nspss-1, mStatus=0}
	Temperature{mValue=36.968002, mType=9, mName=nspss-2, mStatus=0}
	Temperature{mValue=35.208, mType=3, mName=soc-usr, mStatus=0}
	Temperature{mValue=33.431, mType=3, mName=pcb1-usr, mStatus=0}
	Temperature{mValue=34.228, mType=3, mName=pcb2-usr, mStatus=0}
	Temperature{mValue=33.437, mType=3, mName=pcb3-usr, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pmxr2230-bcl-lvl0, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pmxr2230-bcl-lvl1, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pmxr2230-bcl-lvl2, mStatus=0}
	Temperature{mValue=30.827002, mType=3, mName=surf-virt-usr, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pm8550b-bcl-lvl0, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pm8550b-bcl-lvl1, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pm8550b-bcl-lvl2, mStatus=0}
	Temperature{mValue=34.715, mType=3, mName=rf-usr, mStatus=0}
	Temperature{mValue=28.739002, mType=2, mName=batt-virt-usr, mStatus=0}
	Temperature{mValue=28.649002, mType=4, mName=usb-conn, mStatus=0}
	Temperature{mValue=1125.0, mType=7, mName=pm8550b-ibat-lvl0, mStatus=0}
	Temperature{mValue=1125.0, mType=7, mName=pm8550b-ibat-lvl1, mStatus=0}
	Temperature{mValue=33.0, mType=2, mName=battery, mStatus=0}
	Temperature{mValue=30.989002, mType=3, mName=cam0-usr, mStatus=0}
	Temperature{mValue=30.815, mType=3, mName=cam1-usr, mStatus=0}
	Temperature{mValue=29.094002, mType=3, mName=cam2-usr, mStatus=0}
	Temperature{mValue=29.327002, mType=3, mName=cam3-usr, mStatus=0}
	Temperature{mValue=31.006002, mType=3, mName=cam4-usr, mStatus=0}
	Temperature{mValue=30.876001, mType=3, mName=cam5-usr, mStatus=0}
	Temperature{mValue=34.0, mType=4, mName=usb, mStatus=0}
	Temperature{mValue=29.561, mType=3, mName=disp-virt, mStatus=0}
	Temperature{mValue=34.327003, mType=2, mName=pm8550b_tz, mStatus=0}
	Temperature{mValue=37.674004, mType=1, mName=gpuss-0, mStatus=0}
	Temperature{mValue=37.144, mType=1, mName=gpuss-1, mStatus=0}
	Temperature{mValue=86.926, mType=1, mName=gpuss-2, mStatus=0}
	Temperature{mValue=86.858, mType=1, mName=gpuss-3, mStatus=0}
	Temperature{mValue=40.706, mType=1, mName=gpuss-4, mStatus=0}
	Temperature{mValue=86.914, mType=1, mName=gpuss-5, mStatus=0}
	Temperature{mValue=37.86, mType=1, mName=gpuss-6, mStatus=0}
	Temperature{mValue=38.938004, mType=1, mName=gpuss-7, mStatus=0}
	Temperature{mValue=31.011002, mType=3, mName=pogo-usr, mStatus=0}
	Temperature{mValue=86.886, mType=0, mName=cpuss-0, mStatus=0}
	Temperature{mValue=46.552002, mType=0, mName=cpuss-1, mStatus=0}
	Temperature{mValue=42.906002, mType=0, mName=cpu-0-0-0, mStatus=0}
	Temperature{mValue=44.878002, mType=0, mName=cpu-0-0-1, mStatus=0}
	Temperature{mValue=44.686, mType=0, mName=cpu-0-1-0, mStatus=0}
	Temperature{mValue=45.876003, mType=0, mName=cpu-0-1-1, mStatus=0}
	Temperature{mValue=86.950005, mType=0, mName=cpu-1-0-0, mStatus=0}
	Temperature{mValue=86.982, mType=0, mName=cpu-1-0-1, mStatus=0}
	Temperature{mValue=86.948006, mType=0, mName=cpu-1-1-0, mStatus=0}
	Temperature{mValue=86.998, mType=0, mName=cpu-1-1-1, mStatus=0}
	Temperature{mValue=86.892006, mType=0, mName=cpu-1-2-0, mStatus=0}
	Temperature{mValue=46.154003, mType=0, mName=cpu-1-2-1, mStatus=0}
	Temperature{mValue=45.186, mType=0, mName=cpu-1-3-0, mStatus=0}
	Temperature{mValue=45.206, mType=0, mName=cpu-1-3-1, mStatus=0}
	Temperature{mValue=33.4, mType=2, mName=bq27z561-0, mStatus=0}
HAL Ready: true
HAL connection:
	ThermalHAL AIDL 1  connected: yes
Current temperatures from HAL:
	Temperature{mValue=40.691, mType=2, mName=batt-virt-usr, mStatus=0}
	Temperature{mValue=41.000004, mType=2, mName=battery, mStatus=0}
	Temperature{mValue=41.100002, mType=2, mName=bq27z561-0, mStatus=0}
	Temperature{mValue=39.808002, mType=3, mName=cam0-usr, mStatus=0}
	Temperature{mValue=37.997, mType=3, mName=cam1-usr, mStatus=0}
	Temperature{mValue=32.368, mType=3, mName=cam2-usr, mStatus=0}
	Temperature{mValue=32.773003, mType=3, mName=cam3-usr, mStatus=0}
	Temperature{mValue=41.922, mType=3, mName=cam4-usr, mStatus=0}
	Temperature{mValue=39.101, mType=3, mName=cam5-usr, mStatus=0}
	Temperature{mValue=66.542, mType=0, mName=cpu-0-0-0, mStatus=0}
	Temperature{mValue=68.006004, mType=0, mName=cpu-0-0-1, mStatus=0}
	Temperature{mValue=67.64001, mType=0, mName=cpu-0-1-0, mStatus=0}
	Temperature{mValue=68.412, mType=0, mName=cpu-0-1-1, mStatus=0}
	Temperature{mValue=68.026, mType=0, mName=cpu-1-0-0, mStatus=0}
	Temperature{mValue=67.662, mType=0, mName=cpu-1-0-1, mStatus=0}
	Temperature{mValue=67.826004, mType=0, mName=cpu-1-1-0, mStatus=0}
	Temperature{mValue=67.47401, mType=0, mName=cpu-1-1-1, mStatus=0}
	Temperature{mValue=68.15, mType=0, mName=cpu-1-2-0, mStatus=0}
	Temperature{mValue=67.494, mType=0, mName=cpu-1-2-1, mStatus=0}
	Temperature{mValue=66.684006, mType=0, mName=cpu-1-3-0, mStatus=0}
	Temperature{mValue=66.73801, mType=0, mName=cpu-1-3-1, mStatus=0}
	Temperature{mValue=68.94601, mType=0, mName=cpuss-0, mStatus=0}
	Temperature{mValue=68.684006, mType=0, mName=cpuss-1, mStatus=0}
	Temperature{mValue=37.094, mType=3, mName=disp-virt, mStatus=0}
	Temperature{mValue=61.806004, mType=1, mName=gpuss-0, mStatus=0}
	Temperature{mValue=60.266003, mType=1, mName=gpuss-1, mStatus=0}
	Temperature{mValue=64.380005, mType=1, mName=gpuss-2, mStatus=0}
	Temperature{mValue=65.23801, mType=1, mName=gpuss-3, mStatus=0}
	Temperature{mValue=65.51601, mType=1, mName=gpuss-4, mStatus=0}
	Temperature{mValue=66.528, mType=1, mName=gpuss-5, mStatus=0}
	Temperature{mValue=61.500004, mType=1, mName=gpuss-6, mStatus=0}
	Temperature{mValue=64.648, mType=1, mName=gpuss-7, mStatus=0}
	Temperature{mValue=61.370003, mType=9, mName=nspss-0, mStatus=0}
	Temperature{mValue=60.836002, mType=9, mName=nspss-1, mStatus=0}
	Temperature{mValue=60.726, mType=9, mName=nspss-2, mStatus=0}
	Temperature{mValue=52.175003, mType=3, mName=pcb1-usr, mStatus=0}
	Temperature{mValue=48.000004, mType=3, mName=pcb2-usr, mStatus=0}
	Temperature{mValue=43.343002, mType=3, mName=pcb3-usr, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pm8550b-bcl-lvl0, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pm8550b-bcl-lvl1, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pm8550b-bcl-lvl2, mStatus=0}
	Temperature{mValue=-93.0, mType=7, mName=pm8550b-ibat-lvl0, mStatus=0}
	Temperature{mValue=-93.0, mType=7, mName=pm8550b-ibat-lvl1, mStatus=0}
	Temperature{mValue=57.829002, mType=2, mName=pm8550b_tz, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pmxr2230-bcl-lvl0, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pmxr2230-bcl-lvl1, mStatus=0}
	Temperature{mValue=0.0, mType=6, mName=pmxr2230-bcl-lvl2, mStatus=0}
	Temperature{mValue=27.031002, mType=3, mName=pogo-usr, mStatus=0}
	Temperature{mValue=58.801003, mType=3, mName=rf-usr, mStatus=0}
	Temperature{mValue=60.245003, mType=3, mName=soc-usr, mStatus=0}
	Temperature{mValue=39.593002, mType=3, mName=surf-virt-usr, mStatus=0}
	Temperature{mValue=57.000004, mType=4, mName=usb, mStatus=0}
	Temperature{mValue=29.483002, mType=4, mName=usb-conn, mStatus=0}
Current cooling devices from HAL:
	CoolingDevice{mValue=2, mType=0, mName=pwm-tach-fan0}
Temperature static thresholds from HAL:
	TemperatureThreshold{mType=2, mName=batt-virt-usr, mHotThrottlingThresholds=[NaN, 58.0, 61.0, 63.0, NaN, NaN, 65.0], mColdThrottlingThresholds=[NaN, NaN, NaN, NaN, NaN, NaN, NaN]}
	TemperatureThreshold{mType=0, mName=cpu-0-0-0, mHotThrottlingThresholds=[NaN, 89.0, 92.0, 95.0, NaN, NaN, 115.0], mColdThrottlingThresholds=[NaN, NaN, NaN, NaN, NaN, NaN, NaN]}
	TemperatureThreshold{mType=1, mName=gpuss-0, mHotThrottlingThresholds=[NaN, 89.0, 92.0, 95.0, NaN, NaN, 115.0], mColdThrottlingThresholds=[NaN, NaN, NaN, NaN, NaN, NaN, NaN]}
	TemperatureThreshold{mType=3, mName=soc-usr, mHotThrottlingThresholds=[NaN, 89.0, 92.0, 95.0, NaN, NaN, 115.0], mColdThrottlingThresholds=[NaN, NaN, NaN, NaN, NaN, NaN, NaN]}
	TemperatureThreshold{mType=3, mName=surf-virt-usr, mHotThrottlingThresholds=[NaN, 48.0, 50.0, 52.0, NaN, NaN, 60.0], mColdThrottlingThresholds=[NaN, NaN, NaN, NaN, NaN, NaN, NaN]}
	TemperatureThreshold{mType=4, mName=usb-conn, mHotThrottlingThresholds=[NaN, 70.0, NaN, NaN, NaN, NaN, NaN], mColdThrottlingThresholds=[NaN, NaN, NaN, NaN, NaN, NaN, NaN]}
`;
