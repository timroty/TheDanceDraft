import { Button } from "@/components/ui/button";
import Link from "next/link";
import styles from "./homepage.module.css";

function drawBasketball(): string {
  const columns = 53;
  const rows = 47;
  const angle = Math.PI / 6;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const characters = ".,:;+*#";
  const lines: string[] = [];

  for (let row = 0; row < rows; row++) {
    const y = (row - (rows - 1) / 2) / (rows / 2 - 1);
    let line = "";

    for (let column = 0; column < columns; column++) {
      const x = (column - (columns - 1) / 2) / (columns / 2 - 1);
      const radiusSquared = x * x + y * y;
      if (radiusSquared > 1) {
        line += " ";
        continue;
      }

      const depth = Math.sqrt(1 - radiusSquared);
      const rotatedX = x * cosine + y * sine;
      const rotatedY = -x * sine + y * cosine;
      const straightSeam = Math.abs(rotatedX) < 0.026 || Math.abs(rotatedY) < 0.027;
      const curvedSeam = Math.abs(Math.abs(rotatedX) - depth * 0.66) < 0.035;
      if (straightSeam || curvedSeam) {
        line += " ";
        continue;
      }

      const lighting = depth * 0.54 - x * 0.27 - y * 0.2;
      const texture = ((row * 7 + column * 11) % 17) / 88;
      const shade = Math.round((lighting + texture) * (characters.length - 1));
      line += characters[Math.max(0, Math.min(characters.length - 1, shade))];
    }

    lines.push(line);
  }

  return lines.join("\n");
}

const basketball = drawBasketball();

export default function Home() {
  return (
    <main className="dark min-h-svh bg-background text-foreground scheme-dark">
      <header className="border-b">
        <div className={`${styles.frame} flex min-h-14 items-center justify-between gap-4`}>
          <span className="text-xs font-bold tracking-widest uppercase">The Dance Draft</span>
          <Button asChild variant="ghost">
            <Link href="/auth/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <section className={`${styles.frame} ${styles.hero}`} aria-labelledby="homepage-title">
        <pre className={styles.basketball} aria-hidden="true">{basketball}</pre>
        <div>
          <h1 className={styles.title} id="homepage-title">
            The Dance<br />Draft
          </h1>
          <p className="mt-5 max-w-48 text-sm sm:max-w-none sm:text-base">
            A fantasy draft for March Madness.
          </p>
        </div>
      </section>

      <section aria-labelledby="how-to-play" className="border-t">
        <div className={`${styles.frame} py-7 sm:py-9`}>
          <h2 id="how-to-play" className="text-2xl font-bold tracking-tight sm:text-3xl">
            How to play
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft tournament teams and earn points on every win. Here’s an example.
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="flex flex-col gap-2 rounded-lg border p-3">
              <h3 className="font-semibold">Draft your teams</h3>
              <div className="flex-1 rounded-md bg-muted p-2">
                <p className="mb-1 text-xs text-muted-foreground">Your pick</p>
                <div className={`${styles.row} bg-background`}>
                  <strong><span className={styles.seed}>12</span> Nebraska</strong>
                  <span className="text-xs text-muted-foreground">Drafted</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-lg border p-3">
              <h3 className="font-semibold">Score on every win</h3>
              <div className="flex-1 rounded-md bg-muted p-2">
                <p className="mb-1 text-xs text-muted-foreground">First round · Final</p>
                <div className={styles.row}>
                  <span><span className={styles.seed}>5</span> Texas</span>
                  <span>68</span>
                </div>
                <div className={`${styles.row} bg-background`}>
                  <strong><span className={styles.seed}>12</span> Nebraska</strong>
                  <strong>74</strong>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-lg border p-3">
              <h3 className="font-semibold">Climb the standings</h3>
              <div className="flex-1 rounded-md bg-muted p-2">
                <p className="mb-1 text-xs text-muted-foreground">League standings</p>
                <div className={`${styles.row} bg-background`}>
                  <strong>
                    <span className={styles.seed}>1</span> You{" "}
                    <span className="text-xs text-muted-foreground">+6 pts</span>
                  </strong>
                  <strong>18</strong>
                </div>
                <div className={styles.row}>
                  <span><span className={styles.seed}>2</span> Alex</span>
                  <span>16</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t bg-muted">
        <div className={`${styles.frame} flex flex-wrap items-center justify-between gap-3 py-5`}>
          <p className="font-semibold">Ready for draft day?</p>
          <Button asChild size="lg">
            <Link href="/auth/sign-up">Sign up <span aria-hidden="true">↗</span></Link>
          </Button>
        </div>
      </footer>
    </main>
  );
}
