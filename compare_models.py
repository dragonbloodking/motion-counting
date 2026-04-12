"""对比 YOLO11-Pose 不同模型的推理效果"""
import cv2
import time
import numpy as np
from ultralytics import solutions

MODELS = {
    "n (nano)":   "weights/yolo11n-pose.pt",
    "s (small)":  "weights/yolo11s-pose.pt",
    "m (medium)": "weights/yolo11m-pose.pt",
    "l (large)":  "weights/yolo11l-pose.pt",
}

TEST_VIDEO = "video/俯卧撑-上.mp4"
MOTION_CFG = {"point_list": [6, 8, 10], "up_angle": 131.0, "down_angle": 89.0}

SEP = "=" * 70

print(SEP)
print(f"测试视频: {TEST_VIDEO}")
print(f"动作类型: 俯卧撑-上 (关键点: 右肩6/右肘8/右手10)")
print(SEP)

for name, path in MODELS.items():
    cap = cv2.VideoCapture(TEST_VIDEO)
    gym = solutions.AIGym(
        model=path,
        show=False,
        line_width=2,
        up_angle=MOTION_CFG["up_angle"],
        down_angle=MOTION_CFG["down_angle"],
        kpts=MOTION_CFG["point_list"],
        verbose=False,
    )

    frame_count = 0
    total_infer_ms = 0.0
    all_angles = []
    final_count = 0
    kp_confs = []

    start = time.time()
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        frame_count += 1

        t0 = time.time()
        gym.monitor(frame)
        t1 = time.time()
        total_infer_ms += (t1 - t0) * 1000

        # 从 gym 对象读取结果
        if hasattr(gym, "angle") and gym.angle:
            for a in (gym.angle if isinstance(gym.angle, (list, tuple)) else [gym.angle]):
                if a is not None:
                    all_angles.append(float(a))

        if hasattr(gym, "count") and gym.count:
            for c in (gym.count if isinstance(gym.count, (list, tuple)) else [gym.count]):
                if c is not None:
                    final_count = int(c)

        # 关键点置信度需要从模型原始输出获取
        results = gym.model(frame, verbose=False)
        if results and results[0].keypoints is not None and results[0].keypoints.conf is not None:
            for conf_row in results[0].keypoints.conf:
                if len(conf_row) >= 11:
                    kp_confs.append(
                        [float(conf_row[6]), float(conf_row[8]), float(conf_row[10])]
                    )

    cap.release()
    total_time = time.time() - start

    avg_infer = total_infer_ms / max(frame_count, 1)
    fps = frame_count / max(total_time, 0.001)

    angle_avg = float(np.mean(all_angles)) if all_angles else 0
    angle_std = float(np.std(all_angles)) if all_angles else 0

    if kp_confs:
        kp_arr = np.array(kp_confs)
        shoulder_conf = float(kp_arr[:, 0].mean())
        elbow_conf = float(kp_arr[:, 1].mean())
        wrist_conf = float(kp_arr[:, 2].mean())
        overall_kp_conf = float(kp_arr.mean())
    else:
        shoulder_conf = elbow_conf = wrist_conf = overall_kp_conf = 0.0

    print(f"\n--- {name} ---")
    print(f"  帧数:        {frame_count}")
    print(f"  总耗时:      {total_time:.1f}s")
    print(f"  平均推理:    {avg_infer:.1f}ms/帧")
    print(f"  FPS:         {fps:.1f}")
    print(f"  最终计数:    {final_count}")
    print(f"  角度均值:    {angle_avg:.1f} deg")
    print(f"  角度标准差:  {angle_std:.1f} deg")
    print(f"  关键点置信度:")
    print(f"    右肩(6):   {shoulder_conf:.3f}")
    print(f"    右肘(8):   {elbow_conf:.3f}")
    print(f"    右手(10):  {wrist_conf:.3f}")
    print(f"    平均:      {overall_kp_conf:.3f}")

print(f"\n{SEP}")
print("对比完成!")
