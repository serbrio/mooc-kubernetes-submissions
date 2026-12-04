# Log output app

Recreate cluster (in case it was deleted):
> k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2

Build images:
> docker build -t string-generator-app:v1 string-generator/ \
> docker build -t string-responder-app:v1 string-responder/

Import local images to be able to use them locally:
> k3d image import string-generator-app:v1 \
> k3d image import string-responder-app:v1

Deploy application:
> kubectl apply -f manifests/deployment.yaml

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
