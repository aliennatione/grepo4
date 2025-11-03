# 🥇 Golden Repo: Infrastruttura Auto-Costruente con k3s, CI/CD e DR

Questo repository è un sistema **auto-costruente** che parte da zero per arrivare a un cluster k3s operativo, completo di servizi HTTPS, backup automatici e una procedura di disaster recovery documentata. Il suo scopo principale è fornire una base robusta e automatizzata per la gestione dell'infrastruttura e del deployment delle applicazioni, combinando Infrastructure as Code (IaC) con pratiche moderne di CI/CD.

## Descrizione

Il "Golden Repo" è una soluzione completa per il provisioning e la gestione di un cluster Kubernetes leggero (k3s) su Hetzner Cloud. Utilizza OpenTofu per la creazione delle macchine virtuali, Ansible per la configurazione e l'installazione di k3s, e SemaphoreUI per l'automazione CI/CD basata su GitOps. Include anche un sistema di backup e ripristino basato su Restic e uno strumento headless per l'automazione dei task di sviluppo (`roo-batch-runner`). L'intero sistema è progettato per essere replicabile e resiliente, con una chiara procedura di disaster recovery.

## Funzionalità Principali

*   **Infrastruttura Auto-Costruente**: Passa da zero a un cluster k3s operativo con automazione completa.
*   **Provisioning Infrastructure as Code (IaC)**: Gestione delle VM su Hetzner Cloud tramite OpenTofu.
*   **Configurazione e Installazione Automatizzata**: Utilizza Ansible per la configurazione comune degli host e l'installazione di k3s (server e agenti).
*   **Cluster Kubernetes Leggero**: Implementa k3s con Traefik integrato per l'ingress management.
*   **Servizi HTTPS Ready**: Include Cert-Manager per la gestione automatica dei certificati Let's Encrypt e Traefik Middleware per reindirizzamenti HTTPS.
*   **Automazione CI/CD e GitOps**: Integrazione con SemaphoreUI per l'esecuzione di playbook Ansible e il deployment continuo delle applicazioni Kubernetes.
*   **Backup e Disaster Recovery**: Sistema di backup automatizzato con Restic (verso S3 o SSH) e una procedura dettagliata per il ripristino completo del sistema.
*   **Primo Avvio Automatizzato**: Configurazione iniziale degli host tramite cloud-init per l'utente `deployer`.
*   **Utility di Sviluppo Headless**: `roo-batch-runner`, uno strumento in TypeScript per eseguire task batch con l'estensione VS Code Roo Code tramite IPC.

## Tecnologie Utilizzate

*   **OpenTofu**: Per il provisioning dell'infrastruttura su Hetzner Cloud.
*   **Ansible**: Per la configurazione dei sistemi operativi e l'installazione di k3s.
*   **k3s**: Distribuzione leggera di Kubernetes.
*   **Hetzner Cloud**: Fornitore di servizi cloud per le macchine virtuali.
*   **Traefik**: Ingress controller integrato in k3s.
*   **Cert-Manager**: Per la gestione automatica dei certificati TLS (Let's Encrypt).
*   **Restic**: Strumento di backup efficiente e sicuro.
*   **SemaphoreUI**: Piattaforma di CI/CD per l'automazione del workflow.
*   **cloud-init**: Per la configurazione iniziale delle istanze Linux.
*   **TypeScript / Node.js**: Per lo sviluppo del `roo-batch-runner`.
*   **Roo Code (VS Code Extension)**: Per l'interazione con `roo-batch-runner`.

## Struttura del Progetto

Il repository è organizzato nelle seguenti directory principali:

*   `terraform/`: Contiene i file di configurazione OpenTofu (`main.tf`, `variables.tf`, `outputs.tf`) e i template (`inventory.ini.tpl`, `cloud-init.yaml.tpl`) per il provisioning dell'infrastruttura.
*   `inventory/`: Ospita il file `inventory.ini` generato automaticamente da OpenTofu, utilizzato da Ansible per definire gli host target.
*   `roles/`: Contiene i ruoli Ansible riusabili (`common_config` per configurazioni base del sistema e `k3s_install` per l'installazione del cluster).
*   `playbooks/`: Include i playbook Ansible (`bootstrap_k3s.yml`, `deploy_k8s_apps.yml`, `backup_data.yml`) che orchestrano le operazioni.
*   `manifests/`: Raccoglie i manifest Kubernetes per i componenti base del cluster (Cert-Manager, Traefik) e le applicazioni.
*   `roo-batch-runner/`: Contiene l'implementazione del batch runner in TypeScript, con configurazioni (`package.json`, `tsconfig.json`) e definizione dei task (`input/tasks.json`).
*   `SEMAPHORE_SETUP.md`: Documentazione dettagliata per la configurazione di SemaphoreUI.
*   `DR_PROCEDURE.md`: Guida completa per la procedura di Disaster Recovery.

## Installazione e Utilizzo

Per configurare ed eseguire questo progetto, segui i passaggi descritti di seguito.

### Prerequisiti

*   Un account [Hetzner Cloud](https://www.hetzner.com/cloud) e un Token API.
*   Una chiave SSH pubblica caricata nel tuo account Hetzner Cloud.
*   Un'istanza di [SemaphoreUI](https://docs.semaphoreci.com/article/7-getting-started) accessibile, con il repository clonato.
*   **Per il `roo-batch-runner`**: VS Code con l'estensione [Roo Code](https://marketplace.visualstudio.com/items?itemName=roocode.roocode) in esecuzione e la funzionalità IPC abilitata.

### 1. Provisioning dell'Infrastruttura con OpenTofu

Questa fase crea le macchine virtuali su Hetzner Cloud e genera il file di inventario Ansible.

1.  **Configura le variabili**:
    Naviga nella directory `terraform/`. Modifica il file `variables.tf` o crea un file `terraform.tfvars` per specificare le tue configurazioni, come `hcloud_token`, `hcloud_location`, `ssh_key_names`, `master_server_type` e `worker_count`.
2.  **Inizializza OpenTofu**:
    ```bash
    cd terraform
    opentofu init
    ```
3.  **Pianifica e Applica l'infrastruttura**:
    Visualizza il piano di esecuzione e poi applicalo per creare le VM.
    ```bash
    opentofu plan
    opentofu apply -auto-approve
    ```
    Questo processo creerà le VM e genererà automaticamente il file `inventory/inventory.ini` con gli indirizzi IP dei tuoi server.

### 2. Configurazione di SemaphoreUI per CI/CD

Questa fase configura SemaphoreUI per gestire il deployment e i backup del cluster. Fai riferimento a `SEMAPHORE_SETUP.md` per i dettagli completi.

1.  **Clona il Repository**: Clona `my-golden-repo` nella tua istanza di SemaphoreUI.
2.  **Configura Credenziali**:
    *   Crea una **SSH Key** in SemaphoreUI e associa la tua chiave privata per accedere agli host.
    *   Crea un **Environment Group** chiamato `k3s-secrets` e aggiungi la variabile segreta `vault_k3s_token` (un token casuale per k3s).
    *   Crea un **Environment Group** chiamato `backup-secrets` e aggiungi le variabili `vault_restit_password`, `vault_restit_repo` e, opzionalmente per S3, `vault_aws_access_key` e `vault_aws_secret_key`.
3.  **Configura l'Inventario**:
    Crea un **Inventory** in SemaphoreUI basato sul file `inventory/inventory.ini` (generato da OpenTofu) e associalo alla chiave SSH creata.
4.  **Crea i Task Templates**:
    Configura i seguenti task in SemaphoreUI:
    *   `01 - Build Cluster`: Esegue il playbook `playbooks/bootstrap_k3s.yml` (con inventario `inventory.ini` e gruppo di vault `k3s-secrets`). Questo è il primo task da eseguire.
    *   `02 - Deploy Apps`: Esegue il playbook `playbooks/deploy_k8s_apps.yml` (con inventario `localhost`). Utilizzato per il deployment continuo delle applicazioni.
    *   `99 - Backup`: Esegue il playbook `playbooks/backup_data.yml` (con inventario `inventory.ini` e gruppo di vault `backup-secrets`). Ideale per essere schedulato.

    **Importante**: Dopo l'esecuzione del task `01 - Build Cluster`, scarica il file `output/kubeconfig_*.yaml` generato e caricalo manualmente in SemaphoreUI o salvalo in un volume persistente per l'utilizzo da parte del task `02 - Deploy Apps`.

### 3. Procedura di Disaster Recovery

Per una guida completa sulla ricostruzione del sistema da zero, consulta il file `DR_PROCEDURE.md`. In sintesi, i passi includono:

1.  **Ricostruire l'infrastruttura (OpenTofu)**: Eseguire OpenTofu per creare nuovi host, poi il task `01 - Build Cluster` in SemaphoreUI. Scaricare e salvare il nuovo `kubeconfig`.
2.  **Ripristinare i dati (Restic)**: Sui nodi `k3s` con volumi persistenti, installare Restic e ripristinare i dati usando le credenziali del Vault e il percorso di ripristino corretto.
3.  **Deploy delle applicazioni (Kubernetes)**: Eseguire il task `02 - Deploy Applications` in SemaphoreUI.

### 4. Utilizzo del Roo Batch Runner (Opzionale)

Il `roo-batch-runner` è uno strumento per eseguire task di sviluppo in batch tramite l'estensione VS Code Roo Code.

1.  **Installa le dipendenze**:
    ```bash
    cd roo-batch-runner
    npm install
    ```
2.  **Definisci i task**:
    Modifica il file `input/tasks.json` per definire i task che vuoi eseguire. Ogni task include un `id`, un `prompt` e una `mode` (`Code`, `Architect`, `Debug`, `Ask`).
3.  **Avvia il runner**:
    Assicurati che VS Code con l'estensione Roo Code e l'IPC abilitato sia in esecuzione, quindi avvia il batch runner:
    ```bash
    npm start
    ```

## Contribuire

Siamo felici di ricevere contributi a questo progetto! Se hai suggerimenti, bug report o vuoi implementare nuove funzionalità, sentiti libero di aprire una issue o una pull request.

Per contribuire:

1.  Forka il repository.
2.  Crea un nuovo branch (`git checkout -b feature/nome-funzionalita`).
3.  Effettua le tue modifiche e testa.
4.  Esegui il commit delle modifiche (`git commit -am 'Aggiunta nuova funzionalità'`).
5.  Esegui il push del branch (`git push origin feature/nome-funzionalita`).
6.  Apri una Pull Request.

## Licenza

Questo progetto è rilasciato sotto licenza MIT. Per maggiori dettagli, consulta il file `LICENSE` (da creare).