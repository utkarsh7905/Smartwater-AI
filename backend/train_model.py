"""
SmartWater AI - LSTM Model Training Script
Trains a real LSTM neural network on SCADA pressure data for leak detection.

Usage:
    python train_model.py

What this does:
    1. Loads your SCADA pressure & flow CSV data
    2. Creates "leak" vs "normal" labeled windows from the data
    3. Augments the data (since dataset is small) to create more training samples
    4. Trains an LSTM model to classify: normal / warning / critical
    5. Saves the trained model as 'models/lstm_leak_predictor.h5'
"""

import os
import numpy as np
import pandas as pd
from pathlib import Path

# ===================================
# Configuration
# ===================================

DATA_DIR = Path(__file__).parent / "data"
MODEL_DIR = Path(__file__).parent / "models"
MODEL_PATH = MODEL_DIR / "lstm_leak_predictor.h5"

SEQUENCE_LENGTH = 10      # Number of timesteps per input window
EPOCHS = 50               # Training epochs
BATCH_SIZE = 16           # Batch size
VALIDATION_SPLIT = 0.2    # 20% validation data
AUGMENT_FACTOR = 20       # How many augmented copies to create (small dataset needs this)


# ===================================
# Step 1: Load Data
# ===================================

def load_pressure_data():
    """Load the real BattLeDIM 2018 SCADA pressure data."""
    print("\n[Step 1] Loading real BattLeDIM pressure data...")
    
    dfs = []
    
    # Load real 2018 SCADA Pressures (BattLeDIM L-Town)
    scada_path = DATA_DIR / "2018_SCADA_Pressures.csv"
    if scada_path.exists():
        df = pd.read_csv(scada_path, parse_dates=["Timestamp"])
        df = df.set_index("Timestamp")
        print(f"  ✓ BattLeDIM pressures: {len(df)} rows × {len(df.columns)} sensors")
        dfs.append(df)
    
    if not dfs:
        raise FileNotFoundError("No pressure CSV files found in data/")
    
    return dfs


def load_leak_events():
    """Load real BattLeDIM leak events for labeling."""
    print("\n[Step 2] Loading real leak events...")
    
    leak_path = DATA_DIR / "Leakages_Year1.csv"
    if leak_path.exists():
        leaks = pd.read_csv(leak_path, parse_dates=["Timestamp", "Start_Time", "End_Time"])
        print(f"  ✓ Found {len(leaks)} real BattLeDIM leak events")
        return leaks
    
    print("  ⚠ No leak file found, will use pressure drops to detect leaks")
    return None


# ===================================
# Step 2: Create Training Sequences
# ===================================

def create_labeled_sequences(pressure_df, leak_threshold_drop=0.3):
    """
    Create labeled sequences from pressure data.
    
    Labels:
        0 = Normal (stable pressure)
        1 = Warning (pressure declining)
        2 = Critical (sharp pressure drop - likely leak)
    """
    print("\n[Step 3] Creating labeled sequences...")
    
    values = pressure_df.values  # shape: (timesteps, sensors)
    
    # Normalize each sensor column to 0-1 range
    col_min = values.min(axis=0)
    col_max = values.max(axis=0)
    col_range = col_max - col_min
    col_range[col_range == 0] = 1  # avoid divide by zero
    normalized = (values - col_min) / col_range
    
    sequences = []
    labels = []
    
    num_sensors = normalized.shape[1]
    
    for sensor_idx in range(num_sensors):
        sensor_data = normalized[:, sensor_idx]
        
        for i in range(len(sensor_data) - SEQUENCE_LENGTH):
            window = sensor_data[i : i + SEQUENCE_LENGTH]
            
            # Calculate features for labeling
            pressure_drop = window[0] - window[-1]   # positive = dropping
            pressure_std = np.std(window)
            min_val = np.min(window)
            
            # Label based on pressure behavior
            if pressure_drop > leak_threshold_drop or min_val < 0.15:
                label = 2  # Critical - sharp drop (leak pattern)
            elif pressure_drop > 0.15 or pressure_std > 0.15:
                label = 1  # Warning - unstable/declining
            else:
                label = 0  # Normal - stable
            
            sequences.append(window)
            labels.append(label)
    
    X = np.array(sequences)
    y = np.array(labels)
    
    # Count labels
    unique, counts = np.unique(y, return_counts=True)
    label_names = {0: "Normal", 1: "Warning", 2: "Critical"}
    for u, c in zip(unique, counts):
        print(f"  {label_names[u]}: {c} samples")
    
    return X, y


# ===================================
# Step 3: Data Augmentation
# ===================================

def augment_data(X, y, factor=AUGMENT_FACTOR):
    """
    Augment small dataset by adding noise and creating variations.
    This is important because we have limited training data.
    """
    print(f"\n[Step 4] Augmenting data (×{factor})...")
    
    X_aug = [X]
    y_aug = [y]
    
    for i in range(factor):
        # Add Gaussian noise (different amount each time)
        noise_level = np.random.uniform(0.01, 0.05)
        X_noisy = X + np.random.normal(0, noise_level, X.shape)
        X_noisy = np.clip(X_noisy, 0, 1)  # Keep in valid range
        
        # Slight time shift (jitter)
        if np.random.random() > 0.5:
            X_shifted = np.roll(X_noisy, shift=np.random.randint(-2, 3), axis=1)
        else:
            X_shifted = X_noisy
        
        # Slight scaling
        scale = np.random.uniform(0.95, 1.05)
        X_scaled = np.clip(X_shifted * scale, 0, 1)
        
        X_aug.append(X_scaled)
        y_aug.append(y)
    
    X_final = np.concatenate(X_aug, axis=0)
    y_final = np.concatenate(y_aug, axis=0)
    
    print(f"  Original: {len(X)} samples → Augmented: {len(X_final)} samples")
    
    return X_final, y_final


# ===================================
# Step 4: Build & Train LSTM Model
# ===================================

def build_and_train_model(X_train, y_train):
    """Build and train the LSTM neural network."""
    print("\n[Step 5] Building LSTM model...")
    
    # Import TensorFlow here so the rest of the script works without it
    try:
        import tensorflow as tf
        from tensorflow.keras.models import Sequential
        from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
        from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
        from tensorflow.keras.utils import to_categorical
    except ImportError:
        print("\n  ❌ TensorFlow is not installed!")
        print("  Run: pip install tensorflow")
        print("  Or if you're on a newer Python: pip install tensorflow-cpu")
        return None
    
    # Reshape for LSTM: (samples, timesteps, features)
    X_train = X_train.reshape(X_train.shape[0], X_train.shape[1], 1)
    
    # One-hot encode labels (3 classes: normal, warning, critical)
    y_train_cat = to_categorical(y_train, num_classes=3)
    
    # Shuffle data
    indices = np.random.permutation(len(X_train))
    X_train = X_train[indices]
    y_train_cat = y_train_cat[indices]
    
    # Build the model
    model = Sequential([
        # First LSTM layer - learns temporal patterns
        LSTM(64, input_shape=(SEQUENCE_LENGTH, 1), return_sequences=True),
        BatchNormalization(),
        Dropout(0.3),
        
        # Second LSTM layer - learns higher-level patterns
        LSTM(32, return_sequences=False),
        BatchNormalization(),
        Dropout(0.3),
        
        # Dense layers for classification
        Dense(16, activation='relu'),
        Dropout(0.2),
        
        # Output: 3 classes (normal, warning, critical)
        Dense(3, activation='softmax')
    ])
    
    model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    model.summary()
    
    # Callbacks
    callbacks = [
        EarlyStopping(
            monitor='val_loss',
            patience=10,
            restore_best_weights=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=1e-6,
            verbose=1
        )
    ]
    
    # Train
    print(f"\n[Step 6] Training for {EPOCHS} epochs...")
    print("=" * 50)
    
    history = model.fit(
        X_train, y_train_cat,
        epochs=EPOCHS,
        batch_size=BATCH_SIZE,
        validation_split=VALIDATION_SPLIT,
        callbacks=callbacks,
        verbose=1
    )
    
    # Print results
    final_acc = history.history['accuracy'][-1]
    final_val_acc = history.history['val_accuracy'][-1]
    print(f"\n  ✓ Training Accuracy:   {final_acc:.2%}")
    print(f"  ✓ Validation Accuracy: {final_val_acc:.2%}")
    
    return model


# ===================================
# Step 5: Save Model
# ===================================

def save_model(model):
    """Save the trained model."""
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    
    model.save(str(MODEL_PATH))
    print(f"\n[Step 7] Model saved to: {MODEL_PATH}")
    
    # Also save as .keras format (newer TF versions prefer this)
    keras_path = MODEL_DIR / "lstm_leak_predictor.keras"
    try:
        model.save(str(keras_path))
        print(f"  Also saved as: {keras_path}")
    except Exception:
        pass  # .keras format may not be available in older TF
    
    # Print model file size
    size_mb = os.path.getsize(MODEL_PATH) / (1024 * 1024)
    print(f"  Model size: {size_mb:.2f} MB")


# ===================================
# Main Training Pipeline
# ===================================

def main():
    print("=" * 60)
    print("  SmartWater AI - LSTM Model Training")
    print("=" * 60)
    
    # 1. Load data
    pressure_dfs = load_pressure_data()
    leak_events = load_leak_events()
    
    # 2. Create sequences from all pressure datasets
    all_X = []
    all_y = []
    
    for df in pressure_dfs:
        X, y = create_labeled_sequences(df)
        all_X.append(X)
        all_y.append(y)
    
    X = np.concatenate(all_X, axis=0)
    y = np.concatenate(all_y, axis=0)
    
    print(f"\n  Total raw sequences: {len(X)}")
    
    # 3. Augment data
    X_aug, y_aug = augment_data(X, y)
    
    # 4. Build and train
    model = build_and_train_model(X_aug, y_aug)
    
    if model is None:
        print("\n❌ Training failed. Please install TensorFlow:")
        print("   pip install tensorflow")
        return
    
    # 5. Save
    save_model(model)
    
    print("\n" + "=" * 60)
    print("  ✅ Training Complete!")
    print("=" * 60)
    print(f"\n  Your trained model is at: {MODEL_PATH}")
    print("  The dashboard will automatically use it on next restart.")
    print()


if __name__ == "__main__":
    main()
