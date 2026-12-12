# The project app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build images of image-finder and image-response containers:
> docker build -t image-response-app:v0.1 image-response/ \
> docker build -t image-finder-app:v0.1 image-finder/

Import local images to be able to use it locally:
> k3d image import image-response-app:v0.1 \
> k3d image import image-finder-app:v0.1

Restart deployment after new image(s) imported:
> kubectl rollout restart deployment todo-dep

Access todo-app via http://localhost:8081

Check logs:
> kubectl logs todo-dep-... image-finder \
> kubectl logs todo-dep-... image-response

Check persistent volume files:
> docker exec k3d-k3s-default-agent-0 ls /tmp/kube/ \
> docker exec k3d-k3s-default-agent-0 cat /tmp/kube/start_time.txt

### Might be useful

Delete persistent volume claims of other apps using the same pv:
> kubectl delete pvc log-output-claim

Delete and redeploy old persistent volume (might be usefull for rebound):
> kubectl delete pv example-pv \
> kubectl apply -f ../cluster-administration/persistentvolume.yaml

Alternatively for persistent volume rebound, delete the entire "claimRef" block:
> kubectl edit pv example-pv

Delete log-output-app's ingress, so that there is no interference:
> kubectl delete ingress log-output-ingress

Deploy application:
> kubectl apply -f manifests/deployment-persistent.yaml

Deploy service:
> kubectl apply -f manifests/service.yaml

Deploy persistent volume claim:
> kubectl apply -f manifests/persistentvolumeclaim.yaml

Deploy ingress for the project (todo-app):
> kubectl apply -f manifests/ingress.yaml