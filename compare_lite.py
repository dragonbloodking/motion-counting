"""轻量对比：每个模型只推理3帧，比较关键点置信度"""
import cv2
import time
import numpy as np
from ultralytics import YOLO

MODELS = {
    "n (nano)":   "weights/yolo11n-pose.pt",
    "s (small)":  "weights/yolo11s-pose.pt",
    "m (medium)": "weights/yolo11m-pose.pt",
    "l (large)":  "weights/yolo11l-pose.pt",
}

TEST_VIDEO = "video/俯卧撑-上.mp4"

# 读取3帧
cap = cv2.VideoCapture(TEST_VIDEO)
frames = []
for i in range(3):
    ret, frame = cap.read()
    if ret:
        frames.append(frame)
cap.release()

print("=" * 60)
print(f"测试视频: {TEST_VIDEO}")
print(f"测试帧数: {len(frames)}")
print("=" * 60)

for name, path in MODELS.items():
    model = YOLO(path)
    model_info = model.info()

    all_kp_conf = []
    total_ms = 0

    for frame in frames:
        t0 = time.time()
        results = model(frame, verbose=False)
        t1 = time.time()
        total_ms += (t1 - t0) * 1000

        if results[0].keypoints is not None and results[0].keypoints.conf is not None:
            for conf_row in results[0].keypoints.conf:
                all_kp_conf.append(conf_row.cpu().numpy())

    avg_ms = total_ms / max(len(frames), 1)

    print(f"\n--- {name} ---")
    print(f"  参数量:      {model_info[1]:,}")
    print(f"  GFLOPs:      {model_info[3]:.1f}")
    print(f"  推理速度:    {avg_ms:.1f}ms/帧")

    if all_kp_conf:
        arr = np.array(all_kp_conf)
        kp_names = [
            "鼻子", "左眼", "右眼", "左耳", "右耳",
            "左肩", "右肩", "左肘", "右肘", "左手腕", "右手腕",
            "左髋", "右髋", "左膝", "右膝", "左脚踝", "右脚踝",
        ]
        print(f"  关键点平均置信度:")
        for i, kp_name in enumerate(kp_names):
            if i < arr.shape[1]:
                print(f"    {kp_name}:  {arr[:, i].mean():.3f}")
        print(f"  --- 总体平均: {arr.mean():.3f} ---")
    else:
        print("  未检测到关键点")

print(f"\n{'=' * 60}")
print("对比完成!")
