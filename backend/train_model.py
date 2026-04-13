# Script to train the LSTM model on BattLeDIM pressure data
# run: python train_model.py

import numpy as np
import pandas as pd
from pathlib import Path
import os

# paths
DATA_DIR = Path(__file__).parent / "data"
MODELS_DIR = Path(__file__).parent / "models"
MODELS_DIR.mkdir(exist_ok=True)

PRESSURE_FILE = DATA_DIR / "2018_SCADA_Pressures.csv"
LEAKS_FILE = DATA_DIR / "Leakages_Year1.csv"

# model params
WINDOW = 24        # 2 hours of 5-min readings
EPOCHS = 50
BATCH = 32
LSTM1 = 64
LSTM2 = 32
DROPOUT = 0.3

# selected sensors (near leak locations)
SENSORS = {
    'n1': 'S-001', 'n4': 'S-002', 'n31': 'S-003',
    'n54': 'S-004', 'n163': 'S-005', 'n288': 'S-006'
}


def load_data():
    """load pressure CSV and normalize"""
    print("[+] Loading pressure data...")
    df = pd.read_csv(PRESSURE_FILE, parse_dates=['Timestamp'])
    
    # just keep our 6 sensors
    cols = ['Timestamp'] + list(SENSORS.keys())
    cols = [c for c in cols if c in df.columns]
    df = df[cols]
    
    # mWC to Bar
    for col in df.columns[1:]:
        df[col] = df[col] / 10.197
    
    print(f"[+] Loaded {len(df)} timesteps, {len(cols)-1} sensors")
    
    # load leak events for labeling
    if LEAKS_FILE.exists():
        leaks = pd.read_csv(LEAKS_FILE, parse_dates=['Timestamp', 'Start_Time', 'End_Time'])
        print(f"[+] {len(leaks)} leak events loaded")
    else:
        leaks = pd.DataFrame()
        print("[!] No leak labels found")
    
    return df, leaks


def create_labels(df, leaks):
    """assign labels: 0=normal, 1=warning, 2=critical"""
    labels = np.zeros(len(df))
    
    if leaks.empty:
        return labels
    
    for _, leak in leaks.iterrows():
        start = leak.get('Start_Time')
        end = leak.get('End_Time')
        ltype = leak.get('Leak_Type', 'unknown')
        
        if pd.isna(start):
            continue
        
        mask = df['Timestamp'] >= start
        if pd.notna(end):
            mask = mask & (df['Timestamp'] <= end)
        
        if ltype == 'burst':
            labels[mask] = 2  # critical
        else:
            labels[mask] = 1  # warning
    
    counts = [np.sum(labels==i) for i in range(3)]
    print(f"[+] Labels: Normal={counts[0]}, Warning={counts[1]}, Critical={counts[2]}")
    return labels


def normalize(data):
    """minmax normalize each column to 0-1"""
    mins = data.min(axis=0)
    maxs = data.max(axis=0)
    ranges = maxs - mins
    ranges[ranges == 0] = 1  # avoid divide by zero
    return (data - mins) / ranges, mins, maxs


def make_windows(data, labels, window=WINDOW):
    """create sliding windows for LSTM input"""
    X, y = [], []
    for i in range(window, len(data)):
        X.append(data[i-window:i])
        y.append(labels[i])
    return np.array(X), np.array(y)


def augment_data(X, y, target_count=None):
    """oversample minority classes with noise injection"""
    classes, counts = np.unique(y, return_counts=True)
    if target_count is None:
        target_count = int(max(counts) * 0.8)  # dont go full 1:1
    
    X_aug, y_aug = list(X), list(y)
    
    for cls in classes:
        cls_indices = np.where(y == cls)[0]
        if len(cls_indices) >= target_count:
            continue
        
        needed = target_count - len(cls_indices)
        for _ in range(needed):
            idx = np.random.choice(cls_indices)
            sample = X[idx].copy()
            # add noise
            noise = np.random.normal(0, 0.02, sample.shape)
            sample = sample + noise
            # small scale change
            scale = np.random.uniform(0.97, 1.03)
            sample = sample * scale
            X_aug.append(sample)
            y_aug.append(cls)
    
    return np.array(X_aug), np.array(y_aug)


def build_model(input_shape, num_classes=3):
    """build the stacked LSTM"""
    try:
        from tensorflow.keras.models import Sequential
        from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
        from tensorflow.keras.optimizers import Adam
    except ImportError:
        print("[!] TensorFlow not installed. Run: pip install tensorflow")
        return None
    
    model = Sequential([
        LSTM(LSTM1, return_sequences=True, input_shape=input_shape),
        BatchNormalization(),
        Dropout(DROPOUT),
        
        LSTM(LSTM2, return_sequences=False),
        BatchNormalization(),
        Dropout(DROPOUT),
        
        Dense(16, activation='relu'),
        Dropout(0.2),
        Dense(num_classes, activation='softmax')
    ])
    
    model.compile(
        optimizer=Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    model.summary()
    return model


def train():
    """main training function"""
    df, leaks = load_data()
    labels = create_labels(df, leaks)
    
    # get pressure values as numpy array
    sensor_cols = [c for c in df.columns if c != 'Timestamp']
    data = df[sensor_cols].values
    
    # normalize
    data_norm, mins, maxs = normalize(data)
    print(f"[+] Data shape: {data_norm.shape}")
    
    # create windows
    X, y = make_windows(data_norm, labels)
    print(f"[+] Windows: X={X.shape}, y={y.shape}")
    
    # chronological split (no random shuffling for time series)
    n = len(X)
    train_end = int(n * 0.7)
    val_end = int(n * 0.85)
    
    X_train, y_train = X[:train_end], y[:train_end]
    X_val, y_val = X[train_end:val_end], y[train_end:val_end]
    X_test, y_test = X[val_end:], y[val_end:]
    
    print(f"[+] Split: train={len(X_train)}, val={len(X_val)}, test={len(X_test)}")
    
    # augment training data
    X_train, y_train = augment_data(X_train, y_train)
    print(f"[+] After augmentation: {len(X_train)} samples")
    
    # shuffle training data
    idx = np.random.permutation(len(X_train))
    X_train, y_train = X_train[idx], y_train[idx]
    
    # one-hot encode labels
    from tensorflow.keras.utils import to_categorical
    from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
    
    y_train_cat = to_categorical(y_train, 3)
    y_val_cat = to_categorical(y_val, 3)
    y_test_cat = to_categorical(y_test, 3)
    
    # build and train
    model = build_model(X_train.shape[1:])
    if model is None:
        return
    
    callbacks = [
        EarlyStopping(patience=8, restore_best_weights=True, verbose=1),
        ReduceLROnPlateau(factor=0.5, patience=4, verbose=1)
    ]
    
    print("\n[+] Training...")
    history = model.fit(
        X_train, y_train_cat,
        validation_data=(X_val, y_val_cat),
        epochs=EPOCHS,
        batch_size=BATCH,
        callbacks=callbacks,
        verbose=1
    )
    
    # evaluate
    print("\n[+] Evaluating...")
    loss, acc = model.evaluate(X_test, y_test_cat, verbose=0)
    print(f"[+] Test accuracy: {acc:.4f}")
    print(f"[+] Test loss: {loss:.4f}")
    
    # save model
    h5_path = MODELS_DIR / "lstm_leak_predictor.h5"
    keras_path = MODELS_DIR / "lstm_leak_predictor.keras"
    
    model.save(str(h5_path))
    print(f"[+] Saved: {h5_path}")
    
    try:
        model.save(str(keras_path))
        print(f"[+] Saved: {keras_path}")
    except:
        pass
    
    print("\n[+] Done! Restart the server to use the trained model.")


if __name__ == "__main__":
    train()
