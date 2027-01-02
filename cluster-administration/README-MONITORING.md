# Monitoring

Install [helm](https://helm.sh/docs/intro/install/).

Add Prometheus and Grafana repositories:
> helm repo add prometheus-community https://prometheus-community.github.io/helm-charts \
> helm repo add grafana https://grafana.github.io/helm-charts \
> helm repo update

Create separate namespace for monitoring related resources:
> kubectl create namespace monitoring

Install Helm charts using values from the [monitoring](./monitoring/) directory:
```
helm upgrade --install prom prometheus-community/prometheus \
  --namespace monitoring \
  --create-namespace \
  --values prom-values.yaml

helm upgrade --install loki grafana/loki \
  --namespace monitoring \
  --values loki-values.yaml

helm upgrade --install k8smon grafana/k8s-monitoring \
  --namespace monitoring \
  --values k8smon-values.yaml

helm upgrade --install grafana grafana/grafana \
  --namespace monitoring \
  --values grafana-values.yaml
```

Check, all pods of all realeases (prom, loki, k8smon, grafana) are in "Running" state:
> helm list --namespace monitoring \
> kubectl get svc --namespace monitoring \
> kubectl get pods --namespace monitoring 

Make Grafana UI available in your browser:
> kubectl port-forward --namespace monitoring svc/grafana 3000:80

Check logs and metrics in Grafana at http://localhost:3000 (credentials: admin/admin). \
For example, for Loki datasource, use query `{namespace="project"} |="POST"`

---
***Note.***

You might need to make some more RAM available for your cluster in Docker settings.