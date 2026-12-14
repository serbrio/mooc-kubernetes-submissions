# Log output app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build images:
> docker build -t string-generator-app:v3 string-generator/ \
> docker build -t string-responder-app:v3 string-responder/

Import local images to be able to use them locally:
> k3d image import string-generator-app:v3 \
> k3d image import string-responder-app:v3

Restart deployment after new image(s) imported:
> kubectl rollout restart deployment log-output-dep

Access log-output-app via http://localhost:8081

Check logs:
> kubectl logs log-output-dep-... string-generator-app \
> kubectl logs log-output-dep-... string-responder-app

Check persistent volume files:
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/ \
> docker exec k3d-k3s-default-agent-0 cat /tmp/kube/log.txt

How to start ping-pong-app, see the following [readme](../ping_pong/README.md).

### Might be useful

Delete persistent volume claims of other apps using the same pv:
> kubectl delete pvc image-claim

Delete and redeploy old persistent volume (might be usefull for rebound)
(PV is needed for communication between string-generator and string-responder, 
communication between log-output and ping-pong-app is through HTTP though):
> kubectl delete pv example-pv \
> kubectl apply -f ../cluster-administration/persistentvolume.yaml

Alternatively for persistent volume rebound, delete the entire "claimRef" block:
> kubectl edit pv example-pv

Delete todo's ingress, so that there is no interference:
> kubectl delete ingress todo-ingress

Deploy application \
(with persisten volume used for communication between string-generator and string-responder):
> kubectl apply -f manifests/deployment-persistent.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy persistent volume claim:
> kubectl apply -f manifests/persistentvolumeclaim.yaml

Deploy ingress for the log-output-app:
> kubectl apply -f manifests/ingress.yaml