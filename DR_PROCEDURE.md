# 🛡️ Disaster Recovery – Procedura Completa

> **Obiettivo**: Ricostruire l’intero sistema da zero dopo la perdita totale degli host.

## ⚠️ Prerequisiti
- **Infrastructure Code** (`terraform/`) è aggiornato e funzionante.
- **Vault** (SemaphoreUI secrets) contiene tutti i segreti: `vault_k3s_token`, `vault_restit_password`, chiavi S3/SSH.
- **Backup Data** è presente nel repository Restic.

## 🔁 Passo 1: Ricostruisci l’infrastruttura (OpenTofu)
1. Esegui OpenTofu per creare i nuovi host.
2. OpenTofu aggiornerà automaticamente il file `inventory/inventory.ini`.
3. In SemaphoreUI, esegui il task **01 - Build Cluster**.
4. Scarica il nuovo `kubeconfig` da `output/` e salvalo nel sistema CI/CD.

## 🗃️ Passo 2: Ripristina i dati (Restic)
1. Sui nodi con volumi persistenti (host: `k3s`), installa Restic e ripristina i dati.
2. Esegui la CLI di ripristino con le credenziali del Vault:
   ```sh
   # Assicurati di specificare il percorso di ripristino corretto
   restic restore latest \
     --repo="$vault_restit_repo" \
     --password-file <(echo "$vault_restit_password") \
     --target /mnt/data

🚀 Passo 3: Deploy delle applicazioni (Kubernetes)
 * In SemaphoreUI, esegui il task 02 - Deploy Applications.
 * Verifica: kubectl get pods → tutti Running.
 * Conferma che i servizi accedano ai dati ripristinati in /mnt/data.
✅ Test finale
 * Verifica che il backup notturno funzioni (99 - Backup).
 * Il sistema è ora completamente ricostruito tramite IaC.
<!-- end list -->