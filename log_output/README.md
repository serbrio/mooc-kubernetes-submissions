# Log output app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build images:
> docker build -t string-generator-app:v3 string-generator/ \
> docker build -t string-responder-app:v3 string-responder/

Import local images to be able to use them locally:
> k3d image import string-generator-app:v3 \
> k3d image import string-responder-app:v3

Deploy persistent volume:
> kubectl apply -f ../cluster-administration/persistentvolume.yaml

Deploy persistent volume claim:
> kubectl apply -f manifests/persistentvolumeclaim.yaml

Deploy application:
> kubectl apply -f manifests/deployment-persistent.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy ingress:
> kubectl apply -f manifests/ingress.yaml

Delete the project app (todo-app) ingress, so that there is no interference:
> kubectl delete todo-ingress

Access log-output-app via http://localhost:8081

Check logs:
> kubectl logs log-output-dep-... string-generator-app \
> kubectl logs log-output-dep-... string-responder-app

Check persistent volume files:
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/ \
> docker exec k3d-k3s-default-agent-0 cat /tmp/kube/log.txt

How to start ping-pong-app, see the following [readme](../ping_pong/README.md).