# train.py — ResNet18 fine-tuning with balanced weights & CosineAnnealingLR
import argparse
import json
import os
from collections import Counter

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from tqdm import tqdm

from dataset import WasteDataset, LABEL_MAP
from model import WasteClassifier
from utils import print_time, ensure_dir


def train_epoch(model, dataloader, criterion, optimizer, device):
    model.train()
    total_loss = 0.0
    correct = 0
    total = 0
    pbar = tqdm(dataloader, desc="Training", leave=False)
    for data, target in pbar:
        data, target = data.to(device), target.to(device)
        optimizer.zero_grad()
        output = model(data)
        loss = criterion(output, target)
        loss.backward()
        optimizer.step()

        total_loss += loss.item()
        pred = output.argmax(dim=1, keepdim=True)
        correct += pred.eq(target.view_as(pred)).sum().item()
        total += target.size(0)

        pbar.set_postfix({
            'Loss': f'{total_loss / len(pbar):.4f}',
            'Acc': f'{correct / total:.3%}'
        })

    return total_loss / len(dataloader), correct / total


def evaluate(model, dataloader, criterion, device):
    model.eval()
    total_loss = 0.0
    correct = 0
    total = 0
    per_class_correct = [0] * 6
    per_class_total = [0] * 6

    with torch.no_grad():
        for data, target in dataloader:
            data, target = data.to(device), target.to(device)
            output = model(data)
            loss = criterion(output, target)
            total_loss += loss.item()
            pred = output.argmax(dim=1)
            correct += pred.eq(target).sum().item()
            total += target.size(0)
            for p, t in zip(pred.tolist(), target.tolist()):
                per_class_total[t] += 1
                if p == t:
                    per_class_correct[t] += 1

    per_class_acc = {
        LABEL_MAP[i + 1]: (per_class_correct[i] / per_class_total[i] if per_class_total[i] > 0 else 0.0)
        for i in range(6)
    }
    return total_loss / len(dataloader), correct / total, per_class_acc


def compute_class_weights(labels, num_classes=6):
    counts = Counter(labels)
    max_count = max(counts.values())
    # Inverse square-root frequency keeps minority classes balanced without extreme bias
    weights = [(max_count / max(counts[i], 1)) ** 0.5 for i in range(num_classes)]
    return torch.tensor(weights, dtype=torch.float32)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--train_list", type=str, default="data/one-indexed-files-notrash_train.txt")
    parser.add_argument("--val_list", type=str, default="data/one-indexed-files-notrash_val.txt")
    parser.add_argument("--test_list", type=str, default="data/one-indexed-files-notrash_test.txt")
    parser.add_argument("--data_folder", type=str, default="data/pics")
    parser.add_argument("--input_size", type=int, nargs=2, default=[224, 224])
    parser.add_argument("--batch_size", type=int, default=32)
    parser.add_argument("--num_workers", type=int, default=0)
    parser.add_argument("--num_classes", type=int, default=6)
    parser.add_argument("--epochs", type=int, default=12)
    parser.add_argument("--lr", type=float, default=1.5e-4)
    parser.add_argument("--weight_decay", type=float, default=1e-4)
    parser.add_argument("--patience", type=int, default=5)
    parser.add_argument("--checkpoint_dir", type=str, default="checkpoints/final_v4")
    parser.add_argument("--device", type=str, default="cuda" if torch.cuda.is_available() else "cpu")

    args = parser.parse_args()
    device = torch.device(args.device)
    print_time(f"Memulai pelatihan di perangkat: {device}")

    ensure_dir(args.checkpoint_dir)
    best_model_path = os.path.join(args.checkpoint_dir, "best_model.pth")

    train_dataset = WasteDataset(args.train_list, args.data_folder, input_size=args.input_size, augment=True)
    val_dataset = WasteDataset(args.val_list, args.data_folder, input_size=args.input_size, augment=False)
    test_dataset = WasteDataset(args.test_list, args.data_folder, input_size=args.input_size, augment=False)

    train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True, num_workers=args.num_workers)
    val_loader = DataLoader(val_dataset, batch_size=args.batch_size, shuffle=False, num_workers=args.num_workers)
    test_loader = DataLoader(test_dataset, batch_size=args.batch_size, shuffle=False, num_workers=args.num_workers)

    model = WasteClassifier(num_classes=args.num_classes)
    model.init_weights(method="kaiming")
    model = model.to(device)

    class_weights = compute_class_weights(train_dataset.labels, args.num_classes).to(device)
    print_time(f"Class weights: {[round(w, 3) for w in class_weights.tolist()]}")

    criterion = nn.CrossEntropyLoss(weight=class_weights, label_smoothing=0.05)

    backbone_params = [p for n, p in model.named_parameters() if not n.startswith("backbone.fc.")]
    head_params = [p for n, p in model.named_parameters() if n.startswith("backbone.fc.")]
    optimizer = optim.AdamW([
        {"params": backbone_params, "lr": args.lr},
        {"params": head_params, "lr": args.lr * 5.0},
    ], weight_decay=args.weight_decay)

    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs, eta_min=1e-6)

    best_val_acc = 0.0
    best_val_loss = float('inf')
    patience_counter = 0
    history = {'epochs': [], 'train_loss': [], 'train_acc': [], 'val_loss': [], 'val_acc': []}

    for epoch in range(1, args.epochs + 1):
        train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc, val_per_class = evaluate(model, val_loader, criterion, device)
        scheduler.step()

        print_time(
            f"Epoch {epoch}/{args.epochs} | "
            f"Train Loss: {train_loss:.4f}, Acc: {train_acc:.2%} | "
            f"Val Loss: {val_loss:.4f}, Acc: {val_acc:.2%}"
        )

        history['epochs'].append(epoch)
        history['train_loss'].append(train_loss)
        history['train_acc'].append(train_acc)
        history['val_loss'].append(val_loss)
        history['val_acc'].append(val_acc)

        if val_acc > best_val_acc or (val_acc == best_val_acc and val_loss < best_val_loss):
            best_val_acc = val_acc
            best_val_loss = val_loss
            patience_counter = 0
            torch.save({
                'epoch': epoch,
                'model_state_dict': model.state_dict(),
                'val_loss': val_loss,
                'val_acc': val_acc,
            }, best_model_path)
            print_time(f"New best model saved (Val Acc: {val_acc:.2%}, Val Loss: {val_loss:.4f})")
        else:
            patience_counter += 1
            if patience_counter >= args.patience:
                print_time(f"Early stopping at epoch {epoch}")
                break

    with open(os.path.join(args.checkpoint_dir, "history.json"), "w") as f:
        json.dump(history, f, indent=2)

    # Evaluate best model on test set
    ckpt = torch.load(best_model_path, map_location=device, weights_only=True)
    model.load_state_dict(ckpt['model_state_dict'])
    test_loss, test_acc, test_per_class = evaluate(model, test_loader, criterion, device)
    print_time(f"TEST RESULT -> Acc: {test_acc:.2%}, Loss: {test_loss:.4f}")
    print_time(f"Per-class Test Acc: { {k: f'{v:.2%}' for k, v in test_per_class.items()} }")

    with open("test_results.json", "w") as f:
        json.dump({
            "test": {
                "acc": test_acc,
                "loss": test_loss,
                "per_class_acc": test_per_class,
                "best_val_acc": best_val_acc,
                "best_epoch": ckpt['epoch'],
            }
        }, f, indent=2)


if __name__ == "__main__":
    main()
