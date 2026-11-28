import { Button, PageHeader } from "../components/ui";

export default function NotFound() {
  return (
    <>
      <PageHeader eyebrow="404" title="This table doesn't exist" intro="The page you were looking for has been cleared away. Let's get you back to something delicious." image="./images/dark-pumpkin.webp" />
      <div className="container-x flex flex-wrap gap-3 py-14">
        <Button to="/">Back home</Button>
        <Button to="/menu" variant="outline">See the menu</Button>
      </div>
    </>
  );
}
